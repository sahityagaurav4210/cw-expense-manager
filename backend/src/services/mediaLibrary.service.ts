import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { MediaLibrary } from '../db/models/MediaLibrary';
import { User } from '../db/models/User';
import { CaptchaValidationService } from './captchaValidation.service';
import { AuditService } from './audit.service';

const MEDIA_STORAGE_DIR = path.join(process.cwd(), 'uploads', 'medias');

const ensureStorageDir = () => {
  if (!fs.existsSync(MEDIA_STORAGE_DIR)) {
    fs.mkdirSync(MEDIA_STORAGE_DIR, { recursive: true });
  }
};

const cleanupUploadedFile = (file?: Express.Multer.File) => {
  if (file?.path && fs.existsSync(file.path)) {
    try {
      fs.unlinkSync(file.path);
    } catch {
      // Ignore cleanup failure
    }
  }
};

const ALLOWED_DOC_EXTS = ['.pdf', '.docx'];
const ALLOWED_IMAGE_EXTS = ['.jpg', '.jpeg', '.png'];

/**
 * Validates file content using exact magic byte signatures to prevent spoofed extensions/MIME types.
 */
const validateMagicBytes = (ext: string, buffer: Buffer): boolean => {
  if (!buffer || buffer.length < 4) return false;

  if (ext === '.pdf') {
    // %PDF
    return buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46;
  }

  if (ext === '.docx') {
    // ZIP OOXML header (PK\x03\x04) + [Content_Types].xml marker
    const isPkZip =
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      (buffer[2] === 0x03 || buffer[2] === 0x05 || buffer[2] === 0x07) &&
      (buffer[3] === 0x04 || buffer[3] === 0x06 || buffer[3] === 0x08);
    return isPkZip && buffer.includes('[Content_Types].xml');
  }

  if (ext === '.jpg' || ext === '.jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (ext === '.png') {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  return false;
};

export class MediaLibraryService {
  public static async uploadMedia(
    adminId: number,
    file: Express.Multer.File | undefined,
    body: {
      title?: string;
      description?: string;
      visibility?: string;
      captchaText?: string;
      captcha?: string;
      captchaId?: string | number;
    },
    clientIp: string = '127.0.0.1',
    userAgent: string = 'Unknown',
  ) {
    try {
      const captchaCode = body.captchaText || body.captcha || '';
      const isCaptchaValid = await CaptchaValidationService.validate(
        captchaCode,
        body.captchaId ? String(body.captchaId) : 'default',
      );
      if (!isCaptchaValid) {
        throw new Error('Invalid or expired CAPTCHA verification code.');
      }

      if (!file || !file.path) {
        throw new Error('Please select a document (.pdf, .docx) or image (.jpg, .jpeg, .png) to upload.');
      }

      const title = body.title ? String(body.title).trim() : '';
      if (!title || title.length < 2 || title.length > 120) {
        throw new Error('Title must be between 2 and 120 characters.');
      }

      const ext = path.extname(file.originalname).toLowerCase();
      const isDoc = ALLOWED_DOC_EXTS.includes(ext);
      const isImage = ALLOWED_IMAGE_EXTS.includes(ext);

      if (!isDoc && !isImage) {
        throw new Error('Unsupported file extension. Only .pdf, .docx, .jpg, .jpeg, and .png are allowed.');
      }

      const fileBuffer = fs.readFileSync(file.path);
      if (!validateMagicBytes(ext, fileBuffer)) {
        throw new Error(
          `File signature verification failed (invalid magic bytes for ${ext}). The file appears corrupted or spoofed.`,
        );
      }

      ensureStorageDir();
      const visibility = String(body.visibility || 'PRIVATE').toUpperCase() === 'PUBLIC' ? 'PUBLIC' : 'PRIVATE';
      const mediaType = isDoc ? 'DOCUMENT' : 'IMAGE';
      const storedName = file.filename || path.basename(file.path);

      const record = await MediaLibrary.create({
        uploaded_by: adminId,
        title,
        description: body.description ? String(body.description).trim().slice(0, 250) : null,
        media_type: mediaType,
        original_name: path.basename(file.originalname).slice(0, 255),
        stored_name: storedName,
        mime_type: file.mimetype,
        file_ext: ext,
        file_size: file.size,
        visibility,
        is_deleted: false,
      });

      await AuditService.log({
        userId: adminId,
        action: 'ADMIN_MEDIA_UPLOADED',
        category: 'SECURITY',
        status: 'SUCCESS',
        ipAddress: clientIp,
        userAgent,
        details: { mediaId: record.id, title, mediaType, visibility, fileExt: ext },
      });

      return record;
    } catch (err) {
      cleanupUploadedFile(file);
      throw err;
    }
  }

  public static async listMedia(filters: { mediaType?: string; visibility?: string } = {}) {
    const where: any = { is_deleted: false };
    if (filters.mediaType && ['DOCUMENT', 'IMAGE'].includes(filters.mediaType.toUpperCase())) {
      where.media_type = filters.mediaType.toUpperCase();
    }
    if (filters.visibility && ['PRIVATE', 'PUBLIC'].includes(filters.visibility.toUpperCase())) {
      where.visibility = filters.visibility.toUpperCase();
    }

    const items = await MediaLibrary.findAll({
      where,
      include: [
        {
          model: User,
          as: 'uploader',
          attributes: ['id', 'name', 'email'],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    return items.map((item: any) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      media_type: item.media_type,
      original_name: item.original_name,
      stored_name: item.stored_name,
      mime_type: item.mime_type,
      file_ext: item.file_ext,
      file_size: item.file_size,
      visibility: item.visibility,
      public_url: item.visibility === 'PUBLIC' ? `/uploads/medias/${item.stored_name}` : null,
      private_url: `/api/v1/admin/media/${item.id}/file`,
      uploaded_by: item.uploaded_by,
      uploader_name: item.uploader?.name || 'Admin',
      uploader_email: item.uploader?.email || '',
      created_at: item.created_at,
      updated_at: item.updated_at,
    }));
  }

  public static async toggleVisibility(
    adminId: number,
    mediaId: number,
    visibility: 'PRIVATE' | 'PUBLIC',
    clientIp: string = '127.0.0.1',
    userAgent: string = 'Unknown',
  ) {
    const item = await MediaLibrary.findOne({ where: { id: mediaId, is_deleted: false } });
    if (!item) {
      throw new Error('Media or document not found.');
    }

    const nextVisibility = visibility === 'PUBLIC' ? 'PUBLIC' : 'PRIVATE';
    item.visibility = nextVisibility;
    await item.save();

    await AuditService.log({
      userId: adminId,
      action: 'ADMIN_MEDIA_VISIBILITY_UPDATED',
      category: 'SECURITY',
      status: 'SUCCESS',
      ipAddress: clientIp,
      userAgent,
      details: { mediaId: item.id, title: item.title, visibility: nextVisibility },
    });

    return item;
  }

  public static async softDeleteMedia(
    adminId: number,
    mediaId: number,
    clientIp: string = '127.0.0.1',
    userAgent: string = 'Unknown',
  ) {
    const item = await MediaLibrary.findOne({ where: { id: mediaId, is_deleted: false } });
    if (!item) {
      throw new Error('Media or document not found or already deleted.');
    }

    item.is_deleted = true;
    item.deleted_at = new Date();
    item.deleted_by = adminId;
    await item.save();

    await AuditService.log({
      userId: adminId,
      action: 'ADMIN_MEDIA_SOFT_DELETED',
      category: 'SECURITY',
      status: 'SUCCESS',
      ipAddress: clientIp,
      userAgent,
      details: { mediaId: item.id, title: item.title },
    });

    return { id: item.id, deleted: true };
  }

  public static async getMediaFile(mediaId: number, publicOnly: boolean = false) {
    const where: any = { id: mediaId, is_deleted: false };
    if (publicOnly) {
      where.visibility = 'PUBLIC';
    }

    const item = await MediaLibrary.findOne({ where });
    if (!item) {
      throw new Error(publicOnly ? 'Public media not found or access denied.' : 'Media not found.');
    }

    const filePath = path.join(MEDIA_STORAGE_DIR, item.stored_name);
    if (!fs.existsSync(filePath)) {
      throw new Error('Stored file not found on disk.');
    }

    return {
      filePath,
      mimeType: item.mime_type,
      originalName: item.original_name,
    };
  }
}
