import { Op } from 'sequelize';
import { AuditLog } from '../db/models/AuditLog';
import { logger } from '../config/logger.config';

export interface AuditLogInput {
  userId?: number | null;
  email?: string | null;
  action: string;
  category?: 'AUTH' | 'SECURITY' | 'PROFILE' | 'SESSION' | 'FINANCE';
  status?: 'SUCCESS' | 'FAILED';
  ipAddress?: string | null;
  userAgent?: string | null;
  details?: Record<string, any> | null;
}

const parseDeviceLabel = (ua: string = ''): string => {
  if (!ua || ua === 'Unknown') return 'Unknown Device';

  let browser = 'Browser';
  if (ua.includes('Edg/')) browser = 'Edge';
  else if (ua.includes('OPR/') || ua.includes('Opera')) browser = 'Opera';
  else if (ua.includes('Chrome/') && !ua.includes('Chromium')) browser = 'Chrome';
  else if (ua.includes('Firefox/')) browser = 'Firefox';
  else if (ua.includes('Safari/') && !ua.includes('Chrome/')) browser = 'Safari';
  else if (ua.includes('Postman')) browser = 'Postman';

  let os = 'Unknown OS';
  if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';
  else if (ua.includes('Mac OS X') || ua.includes('Macintosh')) os = 'macOS';
  else if (ua.includes('Linux')) os = 'Linux';

  return `${browser} on ${os}`;
};

export class AuditService {
  /**
   * Persists an audit trail entry without ever throwing or blocking primary operations.
   */
  public static async log(input: AuditLogInput): Promise<void> {
    try {
      const ua = input.userAgent ? String(input.userAgent).slice(0, 500) : null;
      await AuditLog.create({
        user_id: input.userId ?? null,
        email: input.email ? String(input.email).trim().slice(0, 100) : null,
        action: String(input.action).slice(0, 80),
        category: input.category || 'AUTH',
        status: input.status || 'SUCCESS',
        ip_address: input.ipAddress ? String(input.ipAddress).slice(0, 64) : null,
        user_agent: ua,
        device: ua ? parseDeviceLabel(ua) : null,
        details: input.details ?? null,
      });
    } catch (err) {
      logger.warn(`[AuditService] Failed to record audit log (${input.action}): ${(err as Error).message}`);
    }
  }

  /**
   * Fetches paginated audit logs strictly scoped to the authenticated user (BOLA-safe).
   */
  public static async getUserAuditLogs(
    userId: number,
    options: {
      category?: string;
      action?: string;
      status?: string;
      page?: number;
      limit?: number;
    } = {},
  ) {
    const page = Math.max(1, Number(options.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(options.limit) || 20));
    const offset = (page - 1) * limit;

    const where: any = { user_id: userId };

    if (options.category) {
      where.category = options.category.toUpperCase();
    }
    if (options.action) {
      where.action = options.action.toUpperCase();
    }
    if (options.status && ['SUCCESS', 'FAILED'].includes(options.status.toUpperCase())) {
      where.status = options.status.toUpperCase();
    }

    const { rows, count } = await AuditLog.findAndCountAll({
      where,
      attributes: ['id', 'action', 'category', 'status', 'ip_address', 'device', 'details', 'created_at'],
      order: [['created_at', 'DESC']],
      limit,
      offset,
    });

    return {
      logs: rows,
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    };
  }

  /**
   * Fetches login & session history strictly scoped to the authenticated user.
   */
  public static async getUserLoginHistory(userId: number, page: number = 1, limit: number = 20) {
    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20));
    const offset = (safePage - 1) * safeLimit;

    const { rows, count } = await AuditLog.findAndCountAll({
      where: {
        user_id: userId,
        action: {
          [Op.in]: [
            'LOGIN_INITIATED',
            'LOGIN_SUCCESS',
            'LOGIN_FAILED',
            'LOGIN_2FA_FAILED',
            'LOGOUT',
            'SESSION_REVOKED',
          ],
        },
      },
      attributes: ['id', 'action', 'status', 'ip_address', 'device', 'details', 'created_at'],
      order: [['created_at', 'DESC']],
      limit: safeLimit,
      offset,
    });

    return {
      logs: rows,
      pagination: {
        total: count,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(count / safeLimit),
      },
    };
  }
}
