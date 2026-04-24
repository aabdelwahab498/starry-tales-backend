import { Router } from 'express';
import * as subscriptionController from '../controllers/subscription.controller';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth.middleware';
import { createSubscriptionSchema } from '../validations/subscription.validation';

const router = Router();

router.post('/', authenticate, validate(createSubscriptionSchema), subscriptionController.createSubscription);
router.get('/me', authenticate, subscriptionController.getMySubscription);

export default router;

