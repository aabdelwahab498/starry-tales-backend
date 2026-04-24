import { Router } from 'express';
import * as drawingController from '../controllers/drawing.controller';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload';
import { createDrawingEntrySchema, voteSchema } from '../validations/drawing.validation';

const router = Router();

router.get('/', drawingController.getDrawingEntries);
router.get('/leaderboard', drawingController.getLeaderboard);
router.get('/:id', drawingController.getDrawingEntryById);

router.post('/', authenticate, upload.single('image'), validate(createDrawingEntrySchema), drawingController.createDrawingEntry);
router.post('/vote', authenticate, validate(voteSchema), drawingController.voteForEntry);

export default router;

