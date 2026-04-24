import { prisma } from '../config/database';
import { ApiError } from '../middleware/error-handler';
import { CreateSubscriptionInput } from '../validations/subscription.validation';

export async function createSubscription(userId: string, data: CreateSubscriptionInput) {
  const existing = await prisma.subscription.findFirst({
    where: { userId, status: 'active' },
  });

  if (existing) {
    const error = new Error('User already has an active subscription') as ApiError;
    error.statusCode = 409;
    throw error;
  }

  const endDate = calculateEndDate(data.plan);

  return prisma.subscription.create({
    data: {
      userId,
      plan: data.plan,
      status: 'active',
      endDate,
    },
  });
}

export async function getUserSubscription(userId: string) {
  return prisma.subscription.findFirst({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function activateSubscriptionAfterPayment(userId: string, plan: 'free' | 'family' | 'premium', paymentId: string) {
  await prisma.subscription.updateMany({
    where: { userId },
    data: { status: 'expired' },
  });

  const endDate = calculateEndDate(plan);

  return prisma.subscription.create({
    data: {
      userId,
      plan,
      status: 'active',
      endDate,
      paymentId,
    },
  });
}

export async function checkExpiredSubscriptions() {
  const expired = await prisma.subscription.findMany({
    where: {
      status: 'active',
      endDate: { lt: new Date() },
    },
  });

  for (const sub of expired) {
    await prisma.subscription.update({
      where: { id: sub.id },
      data: { status: 'expired' },
    });
  }

  return expired.length;
}

function calculateEndDate(plan: string): Date {
  const now = new Date();
  switch (plan) {
    case 'free':
      return new Date(now.setFullYear(now.getFullYear() + 100)); // essentially never expires
    case 'family':
      return new Date(now.setMonth(now.getMonth() + 1));
    case 'premium':
      return new Date(now.setMonth(now.getMonth() + 1));
    default:
      return new Date(now.setMonth(now.getMonth() + 1));
  }
}

