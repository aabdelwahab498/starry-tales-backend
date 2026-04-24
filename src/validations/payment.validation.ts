import { z } from 'zod';
import { OrderStatus, PaymentMethod } from '../generated/prisma/client';

export const saasOrderLineSchema = z.object({
  lineLabel: z.string().min(1, 'Line label is required').max(500),
  quantity: z.number().int().positive('Quantity must be a positive integer'),
  unitPrice: z.number().positive('Unit price must be positive'),
});

export const createSaasOrderSchema = z.object({
  currency: z.string().min(3).max(8).default('EGP'),
  notes: z.string().max(2000).optional(),
  items: z.array(saasOrderLineSchema).min(1, 'At least one line item is required'),
});

export const createPaymentCheckoutSchema = z.object({
  orderId: z.string().uuid('Invalid order ID'),
  method: z.nativeEnum(PaymentMethod).refine((m) => m !== PaymentMethod.online_gateway, {
    message: 'Use POST /api/payments/intent for card / gateway checkout',
  }),
  metadata: z.record(z.string(), z.any()).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.nativeEnum(OrderStatus),
});

export const createPaymentIntentSchema = z.object({
  orderId: z.string().uuid('Invalid order ID'),
});

export const orderIdParamsSchema = z.object({
  orderId: z.string().uuid('Invalid order ID'),
});

export type CreateSaasOrderInput = z.infer<typeof createSaasOrderSchema>;
export type CreatePaymentCheckoutInput = z.infer<typeof createPaymentCheckoutSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type CreatePaymentIntentInput = z.infer<typeof createPaymentIntentSchema>;
