import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { MediaLibraryController } from '../controllers/mediaLibrary.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requireRole } from '../middlewares/role.middleware';
import { uploadMediaLibraryFile } from '../middlewares/upload.middleware';

const router = Router();

router.use(authMiddleware);
router.use(requireRole('ADMIN'));

router.get('/stats', AdminController.getStats);
router.get('/users', AdminController.listUsers);
router.patch('/users/:id/status', AdminController.updateUserStatus);
router.post('/users/:id/logout-all', AdminController.forceLogoutAllUserSessions);
router.post('/users/:id/block-login', AdminController.tempBlockUserLogin);
router.delete('/users/:id/block-login', AdminController.unblockUserLogin);

router.get('/sessions', AdminController.getActiveSessions);
router.delete('/sessions/:userId/:sessionId', AdminController.revokeUserSession);

router.get('/audit-logs', AdminController.getAuditLogs);
router.get('/login-history', AdminController.getLoginHistory);

// Media & Document Library
router.get('/media', MediaLibraryController.listMedia);
router.post('/media', uploadMediaLibraryFile.single('file'), MediaLibraryController.uploadMedia);
router.patch('/media/:id/visibility', MediaLibraryController.toggleVisibility);
router.delete('/media/:id', MediaLibraryController.softDeleteMedia);
router.get('/media/:id/file', MediaLibraryController.getAdminMediaFile);

export default router;
