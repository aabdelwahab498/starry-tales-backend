import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
import * as subscriptionService from '../services/subscription.service';
import { CreateSubscriptionInput } from '../validations/subscription.validation';

export async function createSubscription(req: AuthenticatedRequest, res: Response) {
  const userId = req.user!.id;
  const data = req.body as CreateSubscriptionInput;
  const subscription = await subscriptionService.createSubscription(userId, data);
  res.status(201).json({ success: true, data: subscription });
}

export async function getMySubscription(req: AuthenticatedRequest, res: Response) {
  const userId = req.user!.id;
  const subscription = await subscriptionService.getUserSubscription(userId);
  res.status(200).json({ success: true, data: subscription });
}

