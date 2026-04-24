import { Router } from 'express';
import * as aiStoryController from '../controllers/ai-story.controller';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth.middleware';
import { generateAIStorySchema } from '../validations/ai-story.validation';

const router = Router();

router.post('/', validate(generateAIStorySchema), aiStoryController.generateStory);
router.get('/', authenticate, aiStoryController.getAIStories);
router.get('/:id', authenticate, aiStoryController.getAIStoryById);

export default router;

