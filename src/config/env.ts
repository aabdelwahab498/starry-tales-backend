import dotenv from 'dotenv';

dotenv.config();

export const env = {
  PORT: process.env.PORT || '5000',
  NODE_ENV: (process.env.NODE_ENV || 'development') as string,
  /** Direct TCP URL (used with `PrismaPg` in `src/config/database.ts`). */
  DATABASE_URL: process.env.DATABASE_URL || '',
  /**
   * If set, Prisma Client uses Accelerate instead of a direct adapter.
   * Do not pass Accelerate URLs to `PrismaPg` or `pg`.
   */
  PRISMA_ACCELERATE_URL: process.env.PRISMA_ACCELERATE_URL || process.env.DATABASE_ACCELERATE_URL || '',
  JWT_SECRET: process.env.JWT_SECRET || 'default_secret_change_me',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  PAYMOB_API_KEY: process.env.PAYMOB_API_KEY || '',
  PAYMOB_INTEGRATION_ID: process.env.PAYMOB_INTEGRATION_ID || '',
  PAYMOB_IFRAME_ID: process.env.PAYMOB_IFRAME_ID || '',
  PAYMOB_HMAC_SECRET: process.env.PAYMOB_HMAC_SECRET || '',
  /** When set, generic payment webhook placeholder requires this header value (see payment routes). */
  PAYMENT_WEBHOOK_PLACEHOLDER_SECRET: process.env.PAYMENT_WEBHOOK_PLACEHOLDER_SECRET || '',
  AI_PROVIDER: process.env.AI_PROVIDER || 'openai',
  AI_API_KEY: process.env.AI_API_KEY || '',
} as const;

