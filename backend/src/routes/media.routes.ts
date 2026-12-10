import { Router } from 'express';
import { MediaLibraryController } from '../controllers/mediaLibrary.controller';

const router = Router();

// Publicly accessible endpoint ONLY for items marked visibility='PUBLIC' and is_deleted=false
router.get('/public/:id/file', MediaLibraryController.getPublicMediaFile);

export default router;
