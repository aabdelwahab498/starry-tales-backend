import { z } from 'zod';
import { SubscriptionPlan } from '../types';

export const createSubscriptionSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  plan: z.nativeEnum(SubscriptionPlan),
  durationMonths: z.number().int().min(1).max(12).default(1),
});

export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>;

