import { Op, fn, col } from 'sequelize';
import dayjs from 'dayjs';
import { Expense, User } from '../db/models';
import { redisClient } from '../config/redis.config';
import { logger } from '../config/logger.config';
import { PubSubService } from './pubsub.service';

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/**
 * Schedules and executes a daily 11:00 PM IST (17:30 UTC) digest job
 * that emails each user with the count and total sum of new expenses
 * added on that IST calendar day.
 */
export class DailyExpenseCronService {
  private static timer: NodeJS.Timeout | null = null;

  /**
   * Computes milliseconds until the next 23:00:00 IST (17:30:00 UTC).
   */
  private static getMsUntilNext11PmIst(): { delayMs: number; nextRunIstLabel: string } {
    const now = new Date();
    const nextRunUtc = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 17, 30, 0, 0),
    );

    if (nextRunUtc.getTime() <= now.getTime()) {
      nextRunUtc.setUTCDate(nextRunUtc.getUTCDate() + 1);
    }

    const nextIstDate = new Date(nextRunUtc.getTime() + IST_OFFSET_MS);
    const nextRunIstLabel = nextIstDate.toISOString().replace('T', ' ').slice(0, 19) + ' IST';

    return {
      delayMs: nextRunUtc.getTime() - now.getTime(),
      nextRunIstLabel,
    };
  }

  /**
   * Returns the UTC start/end Date boundaries and formatted label for the current IST day.
   */
  private static getCurrentIstDayBounds(): {
    istDateKey: string;
    istDateDisplay: string;
    startOfDayUtc: Date;
    endOfDayUtc: Date;
  } {
    const nowIst = new Date(Date.now() + IST_OFFSET_MS);
    const year = nowIst.getUTCFullYear();
    const month = nowIst.getUTCMonth();
    const day = nowIst.getUTCDate();

    const startOfDayUtc = new Date(Date.UTC(year, month, day, 0, 0, 0, 0) - IST_OFFSET_MS);
    const endOfDayUtc = new Date(Date.UTC(year, month, day, 23, 59, 59, 999) - IST_OFFSET_MS);
    const istDateKey = nowIst.toISOString().slice(0, 10);
    const istDateDisplay = dayjs(istDateKey).format('DD MMM YYYY');

    return { istDateKey, istDateDisplay, startOfDayUtc, endOfDayUtc };
  }

  public static start(): void {
    if (this.timer) {
      clearTimeout(this.timer);
    }

    const scheduleNext = () => {
      const { delayMs, nextRunIstLabel } = this.getMsUntilNext11PmIst();
      logger.info(`[DailyExpenseCron] Next daily expense summary scheduled for ${nextRunIstLabel}`);

      this.timer = setTimeout(async () => {
        try {
          await this.runDailyDigest();
        } catch (err) {
          logger.error(`[DailyExpenseCron] Unhandled error during daily digest: ${(err as Error).message}`);
        } finally {
          scheduleNext();
        }
      }, delayMs);
    };

    scheduleNext();
  }

  public static async runDailyDigest(): Promise<void> {
    const { istDateKey, istDateDisplay, startOfDayUtc, endOfDayUtc } = this.getCurrentIstDayBounds();

    // Distributed lock so multi-instance deployments only send once per IST day
    const lockKey = `cron:daily_expense_digest:${istDateKey}`;
    try {
      const acquired = await redisClient.set(lockKey, '1', 'EX', 3600, 'NX');
      if (!acquired) {
        logger.info(`[DailyExpenseCron] Digest for ${istDateKey} already processed by another instance.`);
        return;
      }
    } catch (lockErr) {
      logger.warn(`[DailyExpenseCron] Redis lock check skipped: ${(lockErr as Error).message}`);
    }

    const aggregates = (await Expense.findAll({
      attributes: [
        'user_id',
        [fn('COUNT', col('id')), 'expense_count'],
        [fn('COALESCE', fn('SUM', col('amount')), 0), 'total_sum'],
      ],
      where: {
        created_at: {
          [Op.between]: [startOfDayUtc, endOfDayUtc],
        },
      },
      group: ['user_id'],
      raw: true,
    })) as unknown as Array<{ user_id: number; expense_count: string | number; total_sum: string | number }>;

    if (!aggregates || aggregates.length === 0) {
      logger.info(`[DailyExpenseCron] No new expenses added on ${istDateKey}.`);
      return;
    }

    const userIds = aggregates.map((row) => row.user_id);
    const users = await User.findAll({
      where: { id: userIds },
      attributes: ['id', 'name', 'email'],
      raw: true,
    });

    const userMap = new Map<number, { id: number; name: string; email: string }>();
    for (const u of users) {
      userMap.set(u.id, u);
    }

    for (const row of aggregates) {
      const user = userMap.get(row.user_id);
      if (!user?.email) continue;

      const todayExpenseCount = Number(row.expense_count || 0);
      if (todayExpenseCount <= 0) continue;

      const totalAmountNum = parseFloat(String(row.total_sum || 0));
      const formattedSum = totalAmountNum.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

      await PubSubService.publishNewExpenseNotification({
        email: user.email,
        name: user.name || 'User',
        todayExpenseCount,
        totalExpenseSum: formattedSum,
        date: istDateDisplay,
        supportEmail: 'mailto:support@codingworks.in',
        subject: `Daily Expense Summary (${istDateDisplay}): ${todayExpenseCount} expense(s) worth ₹${formattedSum}`,
      });
    }

    logger.info(`[DailyExpenseCron] Dispatched daily expense summaries for ${aggregates.length} user(s) on ${istDateKey}.`);
  }
}
