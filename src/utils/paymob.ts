import crypto from 'crypto';
import { env } from '../config/env';

export function verifyPaymobHmac(payload: Record<string, unknown>, receivedHmac: string): boolean {
  const hmacSecret = env.PAYMOB_HMAC_SECRET;
  if (!hmacSecret || !receivedHmac) return false;

  const orderedKeys = Object.keys(payload).sort();
  const concatenated = orderedKeys.map((key) => payload[key]).join('');

  const computedHmac = crypto.createHmac('sha512', hmacSecret).update(concatenated).digest('hex');

  return crypto.timingSafeEqual(Buffer.from(computedHmac), Buffer.from(receivedHmac));
}

export function buildPaymobIframeUrl(token: string): string {
  return `https://accept.paymob.com/api/acceptance/iframes/${env.PAYMOB_IFRAME_ID}?payment_token=${token}`;
}

