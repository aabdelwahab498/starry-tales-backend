import { Router } from 'express';
import * as blogController from '../controllers/blog.controller';
import { validate } from '../middleware/validate';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { createBlogPostSchema, updateBlogPostSchema } from '../validations/blog.validation';
import { UserRole } from '../types';

const router = Router();

router.get('/', blogController.getBlogPosts);
router.get('/slug/:slug', blogController.getBlogPostBySlug);
router.get('/:id', blogController.getBlogPostById);

router.post('/', authenticate, authorize([UserRole.admin, UserRole.editor]), validate(createBlogPostSchema), blogController.createBlogPost);
router.put('/:id', authenticate, authorize([UserRole.admin, UserRole.editor]), validate(updateBlogPostSchema), blogController.updateBlogPost);
router.delete('/:id', authenticate, authorize([UserRole.admin]), blogController.deleteBlogPost);

export default router;

