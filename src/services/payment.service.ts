import crypto from 'crypto';
import { OrderKind, PaymentMethod, PaymentProvider, Prisma } from '../generated/prisma/client';
import { prisma } from '../config/database';
import { ApiError } from '../middleware/error-handler';
import { env } from '../config/env';
import { verifyPaymobHmac } from '../utils/paymob';
import {
  CreatePaymentCheckoutInput,
  CreateSaasOrderInput,
  UpdateOrderStatusInput,
} from '../validations/payment.validation';

function forbidden(message: string): ApiError {
  const error = new Error(message) as ApiError;
  error.statusCode = 403;
  return error;
}

function badRequest(message: string): ApiError {
  const error = new Error(message) as ApiError;
  error.statusCode = 400;
  return error;
}

function notFound(message: string): ApiError {
  const error = new Error(message) as ApiError;
  error.statusCode = 404;
  return error;
}

function timingSafeEqualString(a: string, b: string): boolean {
  try {
    const ba = Buffer.from(a, 'utf8');
    const bb = Buffer.from(b, 'utf8');
    if (ba.length !== bb.length) {
      return false;
    }
    return crypto.timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}

function assertPlaceholderWebhookAllowed(headers: Record<string, string | string[] | undefined>): void {
  const expected = env.PAYMENT_WEBHOOK_PLACEHOLDER_SECRET;
  if (!expected) {
    if (env.NODE_ENV === 'production') {
      throw forbidden('Webhook placeholder is disabled in production until PAYMENT_WEBHOOK_PLACEHOLDER_SECRET is set');
    }
    return;
  }
  const provided = headers['x-payment-webhook-secret'];
  const value = Array.isArray(provided) ? provided[0] : provided;
  if (!value || !timingSafeEqualString(value, expected)) {
    throw forbidden('Invalid webhook secret');
  }
}

function isPaymobCallbackBody(body: Record<string, unknown>): boolean {
  const obj = body.obj;
  return typeof obj === 'object' && obj !== null && 'order' in obj;
}

export async function createSaasOrder(userId: string, input: CreateSaasOrderInput) {
  let total = 0;
  const lineCreates: Array<{
    productId: null;
    lineLabel: string;
    quantity: number;
    price: Prisma.Decimal;
  }> = [];

  for (const item of input.items) {
    const lineTotal = item.unitPrice * item.quantity;
    total += lineTotal;
    lineCreates.push({
      productId: null,
      lineLabel: item.lineLabel,
      quantity: item.quantity,
      price: new Prisma.Decimal(item.unitPrice),
    });
  }

  return prisma.order.create({
    data: {
      kind: OrderKind.saas,
      status: 'pending',
      total: new Prisma.Decimal(total),
      currency: input.currency,
      notes: input.notes ?? null,
      userId,
      orderItems: { create: lineCreates },
    },
    include: { orderItems: true },
  });
}

function validateMethodMatchesOrderCurrency(method: PaymentMethod, currency: string): void {
  const upper = currency.toUpperCase();
  if (method === PaymentMethod.bank_transfer) {
    if (upper !== 'USD' && upper !== 'EUR') {
      throw badRequest('Bank transfer is only supported for orders in USD or EUR');
    }
  }
  if (method === PaymentMethod.instapay || method === PaymentMethod.vodafone_cash) {
    if (upper !== 'EGP') {
      throw badRequest('InstaPay and Vodafone Cash are only supported for orders in EGP');
    }
  }
}

export async function createPaymentCheckout(userId: string, input: CreatePaymentCheckoutInput) {
  const order = await prisma.order.findUnique({
    where: { id: input.orderId },
    include: { payment: true },
  });

  if (!order) {
    throw notFound('Order not found');
  }

  if (!order.userId || order.userId !== userId) {
    throw forbidden('You can only record payment for orders owned by your account');
  }

  if (order.status !== 'pending') {
    throw badRequest('Order is not pending');
  }

  if (order.payment) {
    throw badRequest('A payment record already exists for this order');
  }

  validateMethodMatchesOrderCurrency(input.method, order.currency);

  return prisma.payment.create({
    data: {
      orderId: order.id,
      amount: order.total,
      currency: order.currency,
      status: 'pending',
      method: input.method,
      provider: PaymentProvider.manual,
      ...(input.metadata !== undefined
        ? { metadata: input.metadata as Prisma.InputJsonValue }
        : {}),
    },
    include: { order: { include: { orderItems: true } } },
  });
}

export async function updateOrderStatusManually(orderId: string, input: UpdateOrderStatusInput) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    throw notFound('Order not found');
  }

  return prisma.order.update({
    where: { id: orderId },
    data: { status: input.status },
    include: { orderItems: { include: { product: true } }, payment: true },
  });
}

export async function createPaymentIntent(orderId: string, userId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { orderItems: { include: { product: true } }, payment: true },
  });

  if (!order) {
    throw notFound('Order not found');
  }

  if (order.userId && order.userId !== userId) {
    throw forbidden('You can only start checkout for orders owned by your account');
  }

  if (order.status !== 'pending') {
    throw badRequest('Order is not pending');
  }

  if (order.payment) {
    throw badRequest('A payment record already exists for this order');
  }

  const authToken = await getPaymobAuthToken();
  const paymobOrder = await createPaymobOrder(authToken, order);
  const paymentKey = await getPaymentKey(authToken, paymobOrder.id, order);

  const iframeUrl = `https://accept.paymob.com/api/acceptance/iframes/${env.PAYMOB_IFRAME_ID}?payment_token=${paymentKey}`;

  await prisma.payment.create({
    data: {
      orderId: order.id,
      amount: order.total,
      currency: order.currency,
      status: 'pending',
      method: PaymentMethod.online_gateway,
      provider: PaymentProvider.paymob,
      paymobOrderId: String(paymobOrder.id),
    },
  });

  return { iframeUrl, paymentKey, paymobOrderId: paymobOrder.id };
}

async function processPaymobWebhook(payload: Record<string, unknown>) {
  if (!env.PAYMOB_HMAC_SECRET) {
    throw badRequest('Paymob webhook is not configured');
  }

  const receivedHmac = typeof payload.hmac === 'string' ? payload.hmac : '';
  if (!verifyPaymobHmac(payload, receivedHmac)) {
    throw badRequest('Invalid webhook signature');
  }

  const obj = payload.obj as Record<string, unknown>;
  const orderRef = obj.order as Record<string, unknown> | undefined;
  const paymobOrderId = orderRef?.id;
  if (typeof paymobOrderId !== 'number' && typeof paymobOrderId !== 'string') {
    throw badRequest('Invalid Paymob payload');
  }

  const success = Boolean(obj.success);
  const transactionId = obj.id;

  const payment = await prisma.payment.findFirst({
    where: { paymobOrderId: String(paymobOrderId) },
    include: { order: true },
  });

  if (!payment) {
    throw notFound('Payment not found');
  }

  await prisma.payment.update({
    where: { id: payment.id },
    data: {
      status: success ? 'success' : 'failed',
      transactionId: transactionId != null ? String(transactionId) : null,
    },
  });

  if (success) {
    await prisma.order.update({
      where: { id: payment.orderId },
      data: { status: 'paid' },
    });
  }

  return { handled: true as const, provider: 'paymob' as const, success, orderId: payment.orderId };
}

export async function handleWebhook(
  body: Record<string, unknown>,
  headers: Record<string, string | string[] | undefined>
): Promise<Record<string, unknown>> {
  if (isPaymobCallbackBody(body)) {
    return processPaymobWebhook(body);
  }

  assertPlaceholderWebhookAllowed(headers);

  return {
    acknowledged: true,
    provider: 'placeholder',
    message: 'Reserved for future Stripe / Paymob unified handling',
  };
}

async function getPaymobAuthToken() {
  const res = await fetch('https://accept.paymob.com/api/auth/tokens', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ api_key: env.PAYMOB_API_KEY }),
  });
  const data = (await res.json()) as { token: string };
  return data.token;
}

async function createPaymobOrder(token: string, order: { total: unknown; id: string }) {
  const res = await fetch('https://accept.paymob.com/api/ecommerce/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      auth_token: token,
      delivery_needed: false,
      amount_cents: Math.round(Number(order.total) * 100),
      currency: 'EGP',
      merchant_order_id: order.id,
      items: [],
    }),
  });
  const data = (await res.json()) as { id: number };
  return data;
}

async function getPaymentKey(
  token: string,
  paymobOrderId: number,
  order: { total: unknown; currency: string; guestEmail?: string | null; guestPhone?: string | null }
) {
  const res = await fetch('https://accept.paymob.com/api/acceptance/payment_keys', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      auth_token: token,
      amount_cents: Math.round(Number(order.total) * 100),
      expiration: 3600,
      order_id: paymobOrderId,
      billing_data: {
        apartment: 'NA',
        email: order.guestEmail || 'guest@starrytales.com',
        floor: 'NA',
        first_name: 'Guest',
        street: 'NA',
        building: 'NA',
        phone_number: order.guestPhone || 'NA',
        shipping_method: 'NA',
        postal_code: 'NA',
        city: 'Cairo',
        country: 'EG',
        last_name: 'User',
        state: 'Cairo',
      },
      currency: order.currency,
      integration_id: Number(env.PAYMOB_INTEGRATION_ID),
    }),
  });
  const data = (await res.json()) as { token: string };
  return data.token;
}
