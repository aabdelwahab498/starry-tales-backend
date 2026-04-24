import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { env } from './env';

const globalForPrisma = global as unknown as { prisma: PrismaClient };
const logLevel =
  env.NODE_ENV === 'development' ? (['query', 'error', 'warn'] as const) : (['error'] as const);

function createClient(): PrismaClient {
  const accelerateUrl = env.PRISMA_ACCELERATE_URL;

  if (accelerateUrl) {
    return new PrismaClient({
      accelerateUrl,
      log: [...logLevel],
    });
  }

  const connectionString = env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      'DATABASE_URL is not set. For direct PostgreSQL access, set DATABASE_URL. For Prisma Accelerate, set PRISMA_ACCELERATE_URL or DATABASE_ACCELERATE_URL instead.'
    );
  }

  const adapter = new PrismaPg({ connectionString });

  return new PrismaClient({
    adapter,
    log: [...logLevel],
  });
}

export const prisma = globalForPrisma.prisma || createClient();

if (env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
