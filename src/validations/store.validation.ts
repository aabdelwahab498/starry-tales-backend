import { z } from 'zod';
import { multilingualField } from './auth.validation';

export const createProductSchema = z.object({
  name: multilingualField,
  description: multilingualField.optional(),
  price: z.number().positive('Price must be positive'),
  stock: z.number().int().nonnegative().default(0),
  image: z.string().url().optional(),
  isActive: z.boolean().optional(),
});

export const updateProductSchema = createProductSchema.partial();

export const createOrderSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().uuid('Invalid product ID'),
      quantity: z.number().int().positive('Quantity must be positive'),
    })
  ).min(1, 'At least one item is required'),
  currency: z.string().optional(),
  userId: z.string().uuid().optional(),
  guestEmail: z.string().email().optional(),
  guestName: z.string().optional(),
  guestPhone: z.string().optional(),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;

