import { Router } from 'express';
import * as storyController from '../controllers/story.controller';
import { validate } from '../middleware/validate';
import { authenticate, authorize, optionalAuthenticate } from '../middleware/auth.middleware';
import { createStorySchema, updateStorySchema } from '../validations/story.validation';
import { UserRole } from '../types';

const router = Router();

router.get('/', optionalAuthenticate, storyController.getStories);
router.get('/:id', optionalAuthenticate, storyController.getStoryById);

router.post(
  '/',
  authenticate,
  authorize([UserRole.admin, UserRole.editor]),
  validate(createStorySchema),
  storyController.createStory
);
router.put(
  '/:id',
  authenticate,
  authorize([UserRole.admin, UserRole.editor]),
  validate(updateStorySchema),
  storyController.updateStory
);
router.delete('/:id', authenticate, authorize([UserRole.admin]), storyController.deleteStory);

export default router;
