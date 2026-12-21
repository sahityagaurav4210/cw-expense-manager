import { UserAppSetting } from '../db/models';
import { sequelize } from '../config/database.config';
import { RedisConfig } from '../config/redis.config';
import { logger } from '../config/logger.config';

export interface AppSettingsPayload {
  currencySymbol: string;
  dateFormat: string;
  compactTables: boolean;
  tableDensity: 'compact' | 'comfortable' | 'spacious';
  debtEmailAlerts: boolean;
  loginEmailAlerts: boolean;
}

const DEFAULT_APP_SETTINGS: AppSettingsPayload = {
  currencySymbol: '₹',
  dateFormat: 'YYYY-MM-DD',
  compactTables: false,
  tableDensity: 'comfortable',
  debtEmailAlerts: true,
  loginEmailAlerts: true,
};

export class AppSettingsService {
  private static columnEnsured = false;

  private static async ensureTableDensityColumn(): Promise<void> {
    if (this.columnEnsured) return;
    try {
      await sequelize.query(
        "ALTER TABLE user_app_settings ADD COLUMN IF NOT EXISTS table_density VARCHAR(20) NOT NULL DEFAULT 'comfortable';",
      );
      this.columnEnsured = true;
    } catch (err) {
      logger.warn(`Failed to ensure table_density column: ${(err as Error).message}`);
    }
  }

  private static getRedisKey(userId: number): string {
    return `app_settings:user:${userId}`;
  }

  private static formatRecord(record: UserAppSetting | null): AppSettingsPayload {
    if (!record) return { ...DEFAULT_APP_SETTINGS };
    const density = (record.table_density ||
      (record.compact_tables ? 'compact' : DEFAULT_APP_SETTINGS.tableDensity)) as AppSettingsPayload['tableDensity'];
    return {
      currencySymbol: record.currency_symbol || DEFAULT_APP_SETTINGS.currencySymbol,
      dateFormat: record.date_format || DEFAULT_APP_SETTINGS.dateFormat,
      compactTables: density === 'compact',
      tableDensity: density,
      debtEmailAlerts: Boolean(record.debt_email_alerts),
      loginEmailAlerts: Boolean(record.login_email_alerts),
    };
  }

  public static async getSettings(userId: number): Promise<AppSettingsPayload> {
    const redis = RedisConfig.getInstance();
    const key = this.getRedisKey(userId);

    try {
      const cached = await redis.get(key);
      if (cached) {
        return { ...DEFAULT_APP_SETTINGS, ...JSON.parse(cached) };
      }
    } catch (err) {
      logger.warn(`Redis read failed for ${key}: ${(err as Error).message}`);
    }

    await this.ensureTableDensityColumn();
    const record = await UserAppSetting.findOne({ where: { user_id: userId } });
    const formatted = this.formatRecord(record);

    try {
      await redis.set(key, JSON.stringify(formatted));
    } catch (err) {
      logger.warn(`Redis write failed for ${key}: ${(err as Error).message}`);
    }

    return formatted;
  }

  public static async updateSettings(
    userId: number,
    payload: Partial<AppSettingsPayload>,
  ): Promise<AppSettingsPayload> {
    await this.ensureTableDensityColumn();
    const existing = await UserAppSetting.findOne({ where: { user_id: userId } });

    const nextDensity =
      payload.tableDensity ??
      (payload.compactTables !== undefined
        ? payload.compactTables
          ? 'compact'
          : 'comfortable'
        : existing?.table_density ?? DEFAULT_APP_SETTINGS.tableDensity);

    const nextValues = {
      currency_symbol: payload.currencySymbol ?? existing?.currency_symbol ?? DEFAULT_APP_SETTINGS.currencySymbol,
      date_format: payload.dateFormat ?? existing?.date_format ?? DEFAULT_APP_SETTINGS.dateFormat,
      compact_tables: nextDensity === 'compact',
      table_density: nextDensity,
      debt_email_alerts:
        payload.debtEmailAlerts !== undefined
          ? Boolean(payload.debtEmailAlerts)
          : existing?.debt_email_alerts ?? DEFAULT_APP_SETTINGS.debtEmailAlerts,
      login_email_alerts:
        payload.loginEmailAlerts !== undefined
          ? Boolean(payload.loginEmailAlerts)
          : existing?.login_email_alerts ?? DEFAULT_APP_SETTINGS.loginEmailAlerts,
    };

    let savedRecord: UserAppSetting;
    if (existing) {
      savedRecord = await existing.update(nextValues);
    } else {
      savedRecord = await UserAppSetting.create({
        user_id: userId,
        ...nextValues,
      });
    }

    const formatted = this.formatRecord(savedRecord);
    const redis = RedisConfig.getInstance();
    const key = this.getRedisKey(userId);

    try {
      await redis.set(key, JSON.stringify(formatted));
    } catch (err) {
      logger.warn(`Redis update failed for ${key}: ${(err as Error).message}`);
    }

    return formatted;
  }
}
