import { Router } from 'express';
import * as contactController from '../controllers/contact.controller';
import { validate } from '../middleware/validate';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { createContactSchema } from '../validations/contact.validation';
import { UserRole } from '../types';

const router = Router();

router.post('/', validate(createContactSchema), contactController.createContactMessage);
router.get('/', authenticate, authorize([UserRole.admin]), contactController.getContactMessages);
router.put('/:id/read', authenticate, authorize([UserRole.admin]), contactController.markContactAsRead);
router.delete('/:id', authenticate, authorize([UserRole.admin]), contactController.deleteContactMessage);

export default router;

