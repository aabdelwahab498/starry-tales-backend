import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../types';
import * as paymentService from '../services/payment.service';
import {
  CreatePaymentCheckoutInput,
  CreatePaymentIntentInput,
  CreateSaasOrderInput,
  UpdateOrderStatusInput,
  orderIdParamsSchema,
} from '../validations/payment.validation';

function validationError(res: Response, details: string[]): void {
  res.status(400).json({ success: false, error: 'Validation failed', details });
}

export async function createSaasOrder(req: AuthenticatedRequest, res: Response): Promise<void> {
  const data = req.body as CreateSaasOrderInput;
  const order = await paymentService.createSaasOrder(req.user!.id, data);
  res.status(201).json({ success: true, data: order });
}

export async function createPaymentCheckout(req: AuthenticatedRequest, res: Response): Promise<void> {
  const data = req.body as CreatePaymentCheckoutInput;
  const payment = await paymentService.createPaymentCheckout(req.user!.id, data);
  res.status(201).json({ success: true, data: payment });
}

export async function updateOrderStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
  const paramsParsed = orderIdParamsSchema.safeParse(req.params);
  if (!paramsParsed.success) {
    validationError(res, paramsParsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`));
    return;
  }
  const data = req.body as UpdateOrderStatusInput;
  const order = await paymentService.updateOrderStatusManually(paramsParsed.data.orderId, data);
  res.status(200).json({ success: true, data: order });
}

export async function createPaymentIntent(req: AuthenticatedRequest, res: Response): Promise<void> {
  const data = req.body as CreatePaymentIntentInput;
  const result = await paymentService.createPaymentIntent(data.orderId, req.user!.id);
  res.status(200).json({ success: true, data: result });
}

export async function handleWebhook(req: Request, res: Response): Promise<void> {
  const body = req.body as Record<string, unknown>;
  const result = await paymentService.handleWebhook(body, req.headers);
  res.status(200).json({ success: true, data: result });
}
