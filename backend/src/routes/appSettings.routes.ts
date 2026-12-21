import { Router } from 'express';
import { AppSettingsController } from '../controllers/appSettings.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', authMiddleware, AppSettingsController.getSettings);
router.put('/', authMiddleware, AppSettingsController.updateSettings);

export default router;
