import { Op } from 'sequelize';
import { User } from '../db/models/User';
import { AuditLog } from '../db/models/AuditLog';
import { Expense } from '../db/models/Expense';
import { redisClient, REDIS_KEY_PREFIX, stripRedisPrefix } from '../config/redis.config';
import { AuditService } from './audit.service';
import { AuthService } from './auth.service';

export class AdminService {
  /**
   * Helper to read temporary login block status from Redis for a list of user IDs.
   */
  private static async getLoginBlockMap(userIds: number[]) {
    const map = new Map<number, { isBlocked: boolean; ttlSeconds: number; reason?: string; blockedUntil?: string }>();
    if (!userIds || userIds.length === 0) return map;

    const keys = userIds.map((id) => `admin:login_block:${id}`);
    const values = await redisClient.mget(keys).catch(() => []);

    for (let i = 0; i < userIds.length; i += 1) {
      const raw = values[i];
      if (!raw) continue;
      let meta: any = {};
      try {
        meta = JSON.parse(raw as string);
      } catch {
        meta = {};
      }
      const ttl = await redisClient.ttl(keys[i]).catch(() => 0);
      if (ttl > 0) {
        map.set(userIds[i], {
          isBlocked: true,
          ttlSeconds: ttl,
          reason: meta.reason || undefined,
          blockedUntil: meta.blockedUntil || undefined,
        });
      }
    }
    return map;
  }

  /**
   * Lists all users with safe profile/status fields (never exposing passwords, TOTP secrets, or payment accounts).
   */
  public static async listUsers() {
    const users = await User.findAll({
      attributes: [
        'id',
        'name',
        'email',
        'phone_no',
        'role',
        'is_active',
        'employment_type',
        'city',
        'state',
        'country',
        'organization_name',
        'designation',
        'two_factor_method',
        'is_authenticator_enabled',
        'created_at',
        'updated_at',
      ],
      order: [['created_at', 'DESC']],
    });

    const blockMap = await this.getLoginBlockMap(users.map((u) => u.id));

    return users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone_no: u.phone_no,
      role: u.role || 'USER',
      is_active: u.is_active !== false,
      login_block: blockMap.get(u.id) || { isBlocked: false, ttlSeconds: 0 },
      employment_type: u.employment_type,
      city: u.city,
      state: u.state,
      country: u.country,
      organization_name: u.organization_name,
      designation: u.designation,
      two_factor_method: u.two_factor_method || 'EMAIL',
      is_authenticator_enabled: Boolean(u.is_authenticator_enabled),
      created_at: u.created_at,
      updated_at: u.updated_at,
    }));
  }

  /**
   * Returns aggregate user and expense statistics for the Admin Panel.
   */
  public static async getStats() {
    const now = new Date();
    const istDateStr = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }); // YYYY-MM-DD
    const [yearStr, monthStr] = istDateStr.split('-');
    const year = Number(yearStr);
    const month = Number(monthStr);
    const lastDay = new Date(year, month, 0).getDate();
    const monthStartStr = `${yearStr}-${monthStr}-01`;
    const monthEndStr = `${yearStr}-${monthStr}-${String(lastDay).padStart(2, '0')}`;

    const monthlyExpenseWhere = {
      expense_date: {
        [Op.between]: [monthStartStr, monthEndStr],
      },
    };

    const incompleteProfileWhere = {
      role: 'USER',
      [Op.or]: [
        { phone_no: null },
        { phone_no: '' },
        { city: null },
        { city: '' },
        { state: null },
        { state: '' },
        { country: null },
        { country: '' },
        { monthly_savings_goal: null },
        { annual_income: null },
        { organization_name: null },
        { organization_name: '' },
        { designation: null },
        { designation: '' },
        { industry: null },
        { industry: '' },
        { organization_type: null },
      ],
    };

    const [
      totalUsers,
      totalRegisteredUsers,
      activeUsers,
      suspendedUsers,
      adminCount,
      monthlyExpensesCount,
      totalExpensesCount,
      monthlyExpensesAmountRaw,
      totalExpensesAmountRaw,
      incompleteProfileUsersCount,
      usersWithoutAnnualIncomeCount,
      usersWithAnnualIncomeCount,
      highestAnnualIncomeRaw,
    ] = await Promise.all([
      User.count(),
      User.count({ where: { role: 'USER' } }),
      User.count({ where: { is_active: true } }),
      User.count({ where: { is_active: false } }),
      User.count({ where: { role: 'ADMIN' } }),
      Expense.count({ where: monthlyExpenseWhere }),
      Expense.count(),
      Expense.sum('amount', { where: monthlyExpenseWhere }),
      Expense.sum('amount'),
      User.count({ where: incompleteProfileWhere }),
      User.count({ where: { role: 'USER', annual_income: null } }),
      User.count({ where: { role: 'USER', annual_income: { [Op.ne]: null } } }),
      User.max('annual_income', { where: { role: 'USER', annual_income: { [Op.ne]: null } } }),
    ]);

    return {
      totalUsers,
      totalRegisteredUsers,
      activeUsers,
      suspendedUsers,
      adminCount,
      monthlyExpensesCount,
      totalExpensesCount,
      monthlyExpensesAmount: Number(monthlyExpensesAmountRaw || 0),
      totalExpensesAmount: Number(totalExpensesAmountRaw || 0),
      incompleteProfileUsersCount,
      usersWithoutAnnualIncomeCount,
      usersWithAnnualIncomeCount,
      highestAnnualIncome: Number(highestAnnualIncomeRaw || 0),
    };
  }

  /**
   * Activates or suspends a target user account and revokes all active sessions if suspended.
   */
  public static async updateUserStatus(
    adminId: number,
    targetUserId: number,
    isActive: boolean,
    clientIp: string = '127.0.0.1',
    userAgent: string = 'Unknown',
  ) {
    if (adminId === targetUserId) {
      throw new Error('You cannot suspend or deactivate your own administrator account.');
    }

    const targetUser = await User.findByPk(targetUserId);
    if (!targetUser) {
      throw new Error('Target user not found.');
    }

    targetUser.is_active = Boolean(isActive);
    await targetUser.save();

    if (!targetUser.is_active) {
      await this.revokeAllUserRedisSessions(targetUserId);
    }

    await AuditService.log({
      userId: adminId,
      action: targetUser.is_active ? 'ADMIN_USER_ACTIVATED' : 'ADMIN_USER_SUSPENDED',
      category: 'SECURITY',
      status: 'SUCCESS',
      ipAddress: clientIp,
      userAgent,
      details: { targetUserId, targetEmail: targetUser.email, is_active: targetUser.is_active },
    });

    return {
      id: targetUser.id,
      name: targetUser.name,
      email: targetUser.email,
      role: targetUser.role || 'USER',
      is_active: targetUser.is_active,
    };
  }

  /**
   * Revokes all active Redis sessions for a given userId.
   */
  private static async revokeAllUserRedisSessions(targetUserId: number): Promise<number> {
    const prefix = `refresh:${targetUserId}:`;
    const rawKeys = await redisClient.keys(`${REDIS_KEY_PREFIX}${prefix}*`).catch(() => []);
    const keys = rawKeys.map(stripRedisPrefix);
    let revokedCount = 0;

    for (const key of keys) {
      const rawToken = key.slice(prefix.length);
      const sid = AuthService.getSessionIdFromToken(rawToken);
      await redisClient.del(key).catch(() => {});
      await redisClient.set(`revoked:sid:${targetUserId}:${sid}`, '1', 'EX', 900).catch(() => {});
      revokedCount += 1;
    }

    return revokedCount;
  }

  /**
   * Lists active sessions aggregated per USER (excluding ADMIN accounts).
   */
  public static async getAllActiveSessions() {
    const rawKeys = await redisClient.keys(`${REDIS_KEY_PREFIX}refresh:*`).catch(() => []);
    const keys = rawKeys.map(stripRedisPrefix);
    if (!keys || keys.length === 0) return [];

    const values = await redisClient.mget(keys).catch(() => []);
    const userSessionsMap = new Map<
      number,
      {
        userId: number;
        activeSessionCount: number;
        latestSessionId: string;
        device: string;
        ipAddress: string;
        lastSignedInAt: string | null;
      }
    >();

    keys.forEach((key, idx) => {
      const parts = key.split(':');
      if (parts.length < 3) return;
      const userId = Number(parts[1]);
      if (!userId || Number.isNaN(userId)) return;

      const rawToken = parts.slice(2).join(':');
      const fallbackSid = AuthService.getSessionIdFromToken(rawToken);
      let meta: any = {};
      if (values[idx]) {
        try {
          meta = JSON.parse(values[idx] as string);
        } catch {
          meta = {};
        }
      }

      const createdAt = meta.createdAt || meta.lastActiveAt || null;
      const existing = userSessionsMap.get(userId);
      const createdMs = createdAt ? new Date(createdAt).getTime() : 0;
      const existingMs = existing?.lastSignedInAt ? new Date(existing.lastSignedInAt).getTime() : 0;

      if (!existing) {
        userSessionsMap.set(userId, {
          userId,
          activeSessionCount: 1,
          latestSessionId: meta.sessionId || fallbackSid,
          device: meta.device || AuthService.parseUserAgent(meta.userAgent),
          ipAddress: meta.ipAddress || 'Unknown IP',
          lastSignedInAt: createdAt,
        });
      } else {
        existing.activeSessionCount += 1;
        if (createdMs >= existingMs) {
          existing.latestSessionId = meta.sessionId || fallbackSid;
          existing.device = meta.device || AuthService.parseUserAgent(meta.userAgent);
          existing.ipAddress = meta.ipAddress || 'Unknown IP';
          existing.lastSignedInAt = createdAt;
        }
      }
    });

    const userIds = Array.from(userSessionsMap.keys());
    if (userIds.length === 0) return [];

    const [users, blockMap, signInCountsRaw] = await Promise.all([
      User.findAll({
        where: { id: userIds, role: 'USER' },
        attributes: ['id', 'name', 'email', 'role', 'is_active'],
        raw: true,
      }),
      this.getLoginBlockMap(userIds),
      AuditLog.findAll({
        attributes: [
          'user_id',
          [AuditLog.sequelize!.fn('COUNT', AuditLog.sequelize!.col('id')), 'sign_in_count'],
          [AuditLog.sequelize!.fn('MAX', AuditLog.sequelize!.col('created_at')), 'last_login_at'],
        ],
        where: {
          user_id: userIds,
          action: 'LOGIN_SUCCESS',
        },
        group: ['user_id'],
        raw: true,
      }) as unknown as Promise<Array<{ user_id: number; sign_in_count: string; last_login_at: string }>>,
    ]);

    const signInMap = new Map<number, { count: number; lastLoginAt: string | null }>();
    for (const row of signInCountsRaw) {
      signInMap.set(Number(row.user_id), {
        count: Number(row.sign_in_count || 0),
        lastLoginAt: row.last_login_at || null,
      });
    }

    const enriched = users.map((u: any) => {
      const sess = userSessionsMap.get(u.id)!;
      const stats = signInMap.get(u.id);
      return {
        userId: u.id,
        sessionId: sess.latestSessionId,
        activeSessionCount: sess.activeSessionCount,
        signInCount: stats?.count || sess.activeSessionCount,
        lastSignedInAt: stats?.lastLoginAt || sess.lastSignedInAt,
        device: sess.device,
        ipAddress: sess.ipAddress,
        userName: u.name,
        userEmail: u.email,
        userRole: u.role || 'USER',
        userIsActive: u.is_active !== false,
        loginBlock: blockMap.get(u.id) || { isBlocked: false, ttlSeconds: 0 },
      };
    });

    enriched.sort((a, b) => {
      const tA = a.lastSignedInAt ? new Date(a.lastSignedInAt).getTime() : 0;
      const tB = b.lastSignedInAt ? new Date(b.lastSignedInAt).getTime() : 0;
      return tB - tA;
    });

    return enriched;
  }

  /**
   * Force-logs out a specific session of any user (with self-logout allowed only via normal logout).
   */
  public static async revokeUserSession(
    adminId: number,
    targetUserId: number,
    sessionId: string,
    clientIp: string = '127.0.0.1',
    userAgent: string = 'Unknown',
  ) {
    const result = await AuthService.revokeSession(targetUserId, sessionId, undefined, clientIp, userAgent);

    await AuditService.log({
      userId: adminId,
      action: 'ADMIN_SESSION_REVOKED',
      category: 'SESSION',
      status: 'SUCCESS',
      ipAddress: clientIp,
      userAgent,
      details: { targetUserId, revokedSessionId: sessionId },
    });

    return result;
  }

  /**
   * Force-logs out all active sessions for a specific user.
   */
  public static async forceLogoutAllUserSessions(
    adminId: number,
    targetUserId: number,
    clientIp: string = '127.0.0.1',
    userAgent: string = 'Unknown',
  ) {
    if (adminId === targetUserId) {
      throw new Error('Cannot force-logout your own current administrator account from here.');
    }

    const targetUser = await User.findByPk(targetUserId, { attributes: ['id', 'email'] });
    if (!targetUser) {
      throw new Error('Target user not found.');
    }

    const revokedCount = await this.revokeAllUserRedisSessions(targetUserId);

    await AuditService.log({
      userId: adminId,
      action: 'ADMIN_USER_FORCE_LOGOUT_ALL',
      category: 'SESSION',
      status: 'SUCCESS',
      ipAddress: clientIp,
      userAgent,
      details: { targetUserId, targetEmail: targetUser.email, revokedCount },
    });

    return { targetUserId, revokedCount };
  }

  /**
   * Temporarily blocks a user from logging in for a specified duration (in minutes).
   */
  public static async tempBlockUserLogin(
    adminId: number,
    targetUserId: number,
    durationMinutes: number,
    reason: string = '',
    clientIp: string = '127.0.0.1',
    userAgent: string = 'Unknown',
  ) {
    if (adminId === targetUserId) {
      throw new Error('You cannot temporarily block your own administrator account.');
    }

    const mins = Math.min(10080, Math.max(1, Math.round(Number(durationMinutes) || 0)));
    if (!mins || Number.isNaN(mins)) {
      throw new Error('Please provide a valid block duration in minutes (1 to 10080).');
    }

    const targetUser = await User.findByPk(targetUserId, { attributes: ['id', 'name', 'email'] });
    if (!targetUser) {
      throw new Error('Target user not found.');
    }

    const ttlSeconds = mins * 60;
    const blockedUntil = new Date(Date.now() + ttlSeconds * 1000).toISOString();
    const cleanReason = reason ? String(reason).trim().slice(0, 200) : '';

    await redisClient.set(
      `admin:login_block:${targetUserId}`,
      JSON.stringify({
        blockedBy: adminId,
        durationMinutes: mins,
        reason: cleanReason,
        blockedUntil,
      }),
      'EX',
      ttlSeconds,
    );

    await AuditService.log({
      userId: adminId,
      action: 'ADMIN_TEMP_LOGIN_BLOCKED',
      category: 'SECURITY',
      status: 'SUCCESS',
      ipAddress: clientIp,
      userAgent,
      details: {
        targetUserId,
        targetEmail: targetUser.email,
        durationMinutes: mins,
        reason: cleanReason || undefined,
        blockedUntil,
      },
    });

    return {
      targetUserId,
      durationMinutes: mins,
      blockedUntil,
      reason: cleanReason,
    };
  }

  /**
   * Removes a temporary login block for a user.
   */
  public static async unblockUserLogin(
    adminId: number,
    targetUserId: number,
    clientIp: string = '127.0.0.1',
    userAgent: string = 'Unknown',
  ) {
    const targetUser = await User.findByPk(targetUserId, { attributes: ['id', 'email'] });
    if (!targetUser) {
      throw new Error('Target user not found.');
    }

    await redisClient.del(`admin:login_block:${targetUserId}`);

    await AuditService.log({
      userId: adminId,
      action: 'ADMIN_TEMP_LOGIN_UNBLOCKED',
      category: 'SECURITY',
      status: 'SUCCESS',
      ipAddress: clientIp,
      userAgent,
      details: { targetUserId, targetEmail: targetUser.email },
    });

    return { targetUserId, unblocked: true };
  }

  /**
   * Lists per-user aggregated audit logs / login history for USER role accounts only (excludes ADMIN).
   */
  public static async getAuditLogs(options: {
    loginOnly?: boolean;
    category?: string;
    status?: string;
    limit?: number;
  } = {}) {
    const where: any = {};

    if (options.loginOnly) {
      where.action = {
        [Op.in]: [
          'LOGIN_INITIATED',
          'LOGIN_SUCCESS',
          'LOGIN_FAILED',
          'LOGIN_2FA_FAILED',
          'LOGOUT',
          'SESSION_REVOKED',
          'ADMIN_SESSION_REVOKED',
          'ADMIN_USER_FORCE_LOGOUT_ALL',
          'ADMIN_TEMP_LOGIN_BLOCKED',
          'ADMIN_TEMP_LOGIN_UNBLOCKED',
        ],
      };
    } else if (options.category) {
      where.category = options.category.toUpperCase();
    }

    if (options.status && ['SUCCESS', 'FAILED'].includes(options.status.toUpperCase())) {
      where.status = options.status.toUpperCase();
    }

    const logs = await AuditLog.findAll({
      where,
      include: [
        {
          model: User,
          attributes: ['id', 'name', 'email', 'role', 'is_active'],
          where: { role: 'USER' },
          required: true,
        },
      ],
      order: [['created_at', 'DESC']],
    });

    const userMap = new Map<
      number,
      {
        user_id: number;
        user_name: string;
        email: string;
        user_role: string;
        user_is_active: boolean;
        signInCount: number;
        failedCount: number;
        totalEvents: number;
        lastSignedInAt: Date | string | null;
        lastActivityAt: Date | string | null;
        lastAction: string;
        lastCategory: string;
        lastStatus: string;
        ip_address: string;
        device: string;
      }
    >();

    for (const l of logs as any[]) {
      const uid = Number(l.user_id);
      if (!uid) continue;

      const existing = userMap.get(uid);
      const isSignIn = l.action === 'LOGIN_SUCCESS';
      const isFailed = l.status === 'FAILED';

      if (!existing) {
        userMap.set(uid, {
          user_id: uid,
          user_name: l.User?.name || `User #${uid}`,
          email: l.email || l.User?.email || 'N/A',
          user_role: l.User?.role || 'USER',
          user_is_active: l.User ? l.User.is_active !== false : true,
          signInCount: isSignIn ? 1 : 0,
          failedCount: isFailed ? 1 : 0,
          totalEvents: 1,
          lastSignedInAt: isSignIn ? l.created_at : null,
          lastActivityAt: l.created_at,
          lastAction: l.action,
          lastCategory: l.category,
          lastStatus: l.status,
          ip_address: l.ip_address || 'Unknown IP',
          device: l.device || 'Unknown Device',
        });
      } else {
        existing.totalEvents += 1;
        if (isSignIn) {
          existing.signInCount += 1;
          if (!existing.lastSignedInAt) {
            existing.lastSignedInAt = l.created_at;
          }
        }
        if (isFailed) {
          existing.failedCount += 1;
        }
      }
    }

    const userIds = Array.from(userMap.keys());
    const blockMap = await this.getLoginBlockMap(userIds);

    return Array.from(userMap.values()).map((entry) => ({
      ...entry,
      login_block: blockMap.get(entry.user_id) || { isBlocked: false, ttlSeconds: 0 },
    }));
  }
}
