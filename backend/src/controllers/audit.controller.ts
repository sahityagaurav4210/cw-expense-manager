import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { AuditService } from '../services/audit.service';

export class AuditController {
  public static async getAuditLogs(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'Unauthorized' });
      }

      const { category, action, status, page, limit } = req.query;
      const result = await AuditService.getUserAuditLogs(userId, {
        category: typeof category === 'string' ? category : undefined,
        action: typeof action === 'string' ? action : undefined,
        status: typeof status === 'string' ? status : undefined,
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 20,
      });

      return res.status(200).json({ status: 'success', data: result });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async getLoginHistory(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'Unauthorized' });
      }

      const { page, limit } = req.query;
      const result = await AuditService.getUserLoginHistory(
        userId,
        page ? Number(page) : 1,
        limit ? Number(limit) : 20,
      );

      return res.status(200).json({ status: 'success', data: result });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }
}
