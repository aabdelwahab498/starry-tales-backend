import { Request } from 'express';
import { UserRole } from '../generated/prisma/client';

export { UserRole };

export enum SubscriptionPlan {
  free = 'free',
  family = 'family',
  premium = 'premium',
}

export enum OrderStatus {
  pending = 'pending',
  paid = 'paid',
  processing = 'processing',
  shipped = 'shipped',
  delivered = 'delivered',
  cancelled = 'cancelled',
}

export enum PaymentStatus {
  pending = 'pending',
  success = 'success',
  failed = 'failed',
}

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: UserRole;
  };
}

export interface MultilingualContent {
  en: string;
  ar?: string;
  fr?: string;
  es?: string;
  de?: string;
  it?: string;
}

export interface JwtPayload {
  id: string;
  email: string;
  role: UserRole;
}

export interface PaymobWebhookBody {
  obj: {
    id: number;
    order: {
      id: number;
    };
    amount_cents: number;
    success: boolean;
    pending: boolean;
    is_void: boolean;
    is_refund: boolean;
    error_occured: boolean;
    created_at: string;
  };
}

