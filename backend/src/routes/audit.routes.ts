import { Router } from 'express';
import { AuditController } from '../controllers/audit.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', AuditController.getAuditLogs);
router.get('/login-history', AuditController.getLoginHistory);

export default router;
