import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { MediaLibraryService } from '../services/mediaLibrary.service';

const getRequestMeta = (req: Request) => {
  const clientIp =
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    req.ip ||
    '127.0.0.1';
  const userAgent = (req.headers['user-agent'] as string) || 'Unknown';
  return { clientIp, userAgent };
};

export class MediaLibraryController {
  public static async uploadMedia(req: AuthenticatedRequest, res: Response) {
    try {
      const adminId = req.user?.id;
      if (!adminId) return res.status(401).json({ status: 'error', message: 'Unauthorized' });

      const { clientIp, userAgent } = getRequestMeta(req);
      const record = await MediaLibraryService.uploadMedia(adminId, req.file, req.body, clientIp, userAgent);

      return res.status(201).json({
        status: 'success',
        message: 'Media uploaded successfully.',
        data: record,
      });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async listMedia(req: AuthenticatedRequest, res: Response) {
    try {
      const { mediaType, visibility } = req.query;
      const items = await MediaLibraryService.listMedia({
        mediaType: typeof mediaType === 'string' ? mediaType : undefined,
        visibility: typeof visibility === 'string' ? visibility : undefined,
      });
      return res.status(200).json({ status: 'success', data: items });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async toggleVisibility(req: AuthenticatedRequest, res: Response) {
    try {
      const adminId = req.user?.id;
      if (!adminId) return res.status(401).json({ status: 'error', message: 'Unauthorized' });

      const mediaId = Number(req.params.id);
      if (!mediaId || Number.isNaN(mediaId)) {
        return res.status(400).json({ status: 'error', message: 'Valid media ID is required.' });
      }

      const visibility = String(req.body?.visibility || '').toUpperCase();
      if (!['PRIVATE', 'PUBLIC'].includes(visibility)) {
        return res.status(400).json({ status: 'error', message: 'Visibility must be PRIVATE or PUBLIC.' });
      }

      const { clientIp, userAgent } = getRequestMeta(req);
      const updated = await MediaLibraryService.toggleVisibility(
        adminId,
        mediaId,
        visibility as 'PRIVATE' | 'PUBLIC',
        clientIp,
        userAgent,
      );

      return res.status(200).json({
        status: 'success',
        message: `Document visibility updated to ${updated.visibility}.`,
        data: updated,
      });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async softDeleteMedia(req: AuthenticatedRequest, res: Response) {
    try {
      const adminId = req.user?.id;
      if (!adminId) return res.status(401).json({ status: 'error', message: 'Unauthorized' });

      const mediaId = Number(req.params.id);
      if (!mediaId || Number.isNaN(mediaId)) {
        return res.status(400).json({ status: 'error', message: 'Valid media ID is required.' });
      }

      const { clientIp, userAgent } = getRequestMeta(req);
      const result = await MediaLibraryService.softDeleteMedia(adminId, mediaId, clientIp, userAgent);

      return res.status(200).json({
        status: 'success',
        message: 'Document soft-deleted successfully.',
        data: result,
      });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async getAdminMediaFile(req: AuthenticatedRequest, res: Response) {
    try {
      const mediaId = Number(req.params.id);
      if (!mediaId || Number.isNaN(mediaId)) {
        return res.status(400).json({ status: 'error', message: 'Valid media ID is required.' });
      }

      const fileInfo = await MediaLibraryService.getMediaFile(mediaId, false);
      res.setHeader('Content-Type', fileInfo.mimeType);
      res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(fileInfo.originalName)}"`);
      return res.sendFile(fileInfo.filePath);
    } catch (err) {
      return res.status(404).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async getPublicMediaFile(req: Request, res: Response) {
    try {
      const mediaId = Number(req.params.id);
      if (!mediaId || Number.isNaN(mediaId)) {
        return res.status(400).json({ status: 'error', message: 'Valid media ID is required.' });
      }

      const fileInfo = await MediaLibraryService.getMediaFile(mediaId, true);
      res.setHeader('Content-Type', fileInfo.mimeType);
      res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(fileInfo.originalName)}"`);
      return res.sendFile(fileInfo.filePath);
    } catch (err) {
      return res.status(404).json({ status: 'error', message: (err as Error).message });
    }
  }
}
