import { Router } from 'express';
import * as paymentController from '../controllers/payment.controller';
import { validate } from '../middleware/validate';
import { authenticate, authorize } from '../middleware/auth.middleware';
import {
  createSaasOrderSchema,
  createPaymentCheckoutSchema,
  updateOrderStatusSchema,
  createPaymentIntentSchema,
} from '../validations/payment.validation';
import { UserRole } from '../types';

const router = Router();

router.post('/webhook', paymentController.handleWebhook);

router.post(
  '/orders',
  authenticate,
  validate(createSaasOrderSchema),
  paymentController.createSaasOrder
);

router.post(
  '/checkout',
  authenticate,
  validate(createPaymentCheckoutSchema),
  paymentController.createPaymentCheckout
);

router.patch(
  '/orders/:orderId/status',
  authenticate,
  authorize([UserRole.admin]),
  validate(updateOrderStatusSchema),
  paymentController.updateOrderStatus
);

router.post(
  '/intent',
  authenticate,
  validate(createPaymentIntentSchema),
  paymentController.createPaymentIntent
);

export default router;
