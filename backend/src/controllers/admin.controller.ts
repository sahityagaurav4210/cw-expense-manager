import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { AdminService } from '../services/admin.service';

const getRequestMeta = (req: AuthenticatedRequest) => {
  const clientIp =
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    req.ip ||
    '127.0.0.1';
  const userAgent = (req.headers['user-agent'] as string) || 'Unknown';
  return { clientIp, userAgent };
};

export class AdminController {
  public static async listUsers(_req: AuthenticatedRequest, res: Response) {
    try {
      const users = await AdminService.listUsers();
      return res.status(200).json({ status: 'success', data: users });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async getStats(_req: AuthenticatedRequest, res: Response) {
    try {
      const stats = await AdminService.getStats();
      return res.status(200).json({ status: 'success', data: stats });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async updateUserStatus(req: AuthenticatedRequest, res: Response) {
    try {
      const adminId = req.user?.id;
      if (!adminId) {
        return res.status(401).json({ status: 'error', message: 'Unauthorized' });
      }

      const targetUserId = Number(req.params.id);
      if (!targetUserId || Number.isNaN(targetUserId)) {
        return res.status(400).json({ status: 'error', message: 'Valid user ID is required.' });
      }

      const { is_active } = req.body;
      if (typeof is_active !== 'boolean') {
        return res.status(400).json({ status: 'error', message: 'is_active boolean is required.' });
      }

      const { clientIp, userAgent } = getRequestMeta(req);
      const updated = await AdminService.updateUserStatus(adminId, targetUserId, is_active, clientIp, userAgent);
      return res.status(200).json({
        status: 'success',
        message: `User ${updated.is_active ? 'activated' : 'suspended'} successfully.`,
        data: updated,
      });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async getActiveSessions(_req: AuthenticatedRequest, res: Response) {
    try {
      const sessions = await AdminService.getAllActiveSessions();
      return res.status(200).json({ status: 'success', data: sessions });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async revokeUserSession(req: AuthenticatedRequest, res: Response) {
    try {
      const adminId = req.user?.id;
      if (!adminId) return res.status(401).json({ status: 'error', message: 'Unauthorized' });

      const targetUserId = Number(req.params.userId);
      const { sessionId } = req.params;
      if (!targetUserId || Number.isNaN(targetUserId) || !sessionId) {
        return res.status(400).json({ status: 'error', message: 'Valid userId and sessionId are required.' });
      }

      const { clientIp, userAgent } = getRequestMeta(req);
      const result = await AdminService.revokeUserSession(adminId, targetUserId, sessionId, clientIp, userAgent);
      return res.status(200).json({
        status: 'success',
        message: 'User session logged out successfully.',
        data: result,
      });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async forceLogoutAllUserSessions(req: AuthenticatedRequest, res: Response) {
    try {
      const adminId = req.user?.id;
      if (!adminId) return res.status(401).json({ status: 'error', message: 'Unauthorized' });

      const targetUserId = Number(req.params.id);
      if (!targetUserId || Number.isNaN(targetUserId)) {
        return res.status(400).json({ status: 'error', message: 'Valid user ID is required.' });
      }

      const { clientIp, userAgent } = getRequestMeta(req);
      const result = await AdminService.forceLogoutAllUserSessions(adminId, targetUserId, clientIp, userAgent);
      return res.status(200).json({
        status: 'success',
        message: `Logged out ${result.revokedCount} active session(s) for user.`,
        data: result,
      });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async tempBlockUserLogin(req: AuthenticatedRequest, res: Response) {
    try {
      const adminId = req.user?.id;
      if (!adminId) return res.status(401).json({ status: 'error', message: 'Unauthorized' });

      const targetUserId = Number(req.params.id);
      if (!targetUserId || Number.isNaN(targetUserId)) {
        return res.status(400).json({ status: 'error', message: 'Valid user ID is required.' });
      }

      const { durationMinutes, reason } = req.body;
      const { clientIp, userAgent } = getRequestMeta(req);
      const result = await AdminService.tempBlockUserLogin(
        adminId,
        targetUserId,
        Number(durationMinutes),
        typeof reason === 'string' ? reason : '',
        clientIp,
        userAgent,
      );

      return res.status(200).json({
        status: 'success',
        message: `User login temporarily blocked for ${result.durationMinutes} minute(s).`,
        data: result,
      });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async unblockUserLogin(req: AuthenticatedRequest, res: Response) {
    try {
      const adminId = req.user?.id;
      if (!adminId) return res.status(401).json({ status: 'error', message: 'Unauthorized' });

      const targetUserId = Number(req.params.id);
      if (!targetUserId || Number.isNaN(targetUserId)) {
        return res.status(400).json({ status: 'error', message: 'Valid user ID is required.' });
      }

      const { clientIp, userAgent } = getRequestMeta(req);
      const result = await AdminService.unblockUserLogin(adminId, targetUserId, clientIp, userAgent);
      return res.status(200).json({
        status: 'success',
        message: 'Temporary login block removed successfully.',
        data: result,
      });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async getAuditLogs(req: AuthenticatedRequest, res: Response) {
    try {
      const { category, status, limit } = req.query;
      const logs = await AdminService.getAuditLogs({
        loginOnly: false,
        category: typeof category === 'string' ? category : undefined,
        status: typeof status === 'string' ? status : undefined,
        limit: limit ? Number(limit) : 100,
      });
      return res.status(200).json({ status: 'success', data: logs });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async getLoginHistory(req: AuthenticatedRequest, res: Response) {
    try {
      const { status, limit } = req.query;
      const logs = await AdminService.getAuditLogs({
        loginOnly: true,
        status: typeof status === 'string' ? status : undefined,
        limit: limit ? Number(limit) : 100,
      });
      return res.status(200).json({ status: 'success', data: logs });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }
}
