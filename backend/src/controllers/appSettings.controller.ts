import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { AppSettingsService } from '../services/appSettings.service';

export class AppSettingsController {
  public static async getSettings(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'Unauthorized' });
      }

      const data = await AppSettingsService.getSettings(userId);
      return res.status(200).json({
        status: 'success',
        data,
      });
    } catch (err) {
      return res.status(500).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async updateSettings(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'Unauthorized' });
      }

      const data = await AppSettingsService.updateSettings(userId, req.body || {});
      return res.status(200).json({
        status: 'success',
        message: 'App settings saved successfully.',
        data,
      });
    } catch (err) {
      return res.status(500).json({ status: 'error', message: (err as Error).message });
    }
  }
}
