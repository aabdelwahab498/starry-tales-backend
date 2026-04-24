import { prisma } from '../config/database';
import { CreateContactInput } from '../validations/contact.validation';

export async function createContactMessage(data: CreateContactInput) {
  return prisma.contactMessage.create({
    data,
  });
}

export async function getContactMessages() {
  return prisma.contactMessage.findMany({
    orderBy: { createdAt: 'desc' },
  });
}

export async function getContactMessageById(id: string) {
  return prisma.contactMessage.findUnique({ where: { id } });
}

export async function markContactAsRead(id: string) {
  return prisma.contactMessage.update({
    where: { id },
    data: { isRead: true },
  });
}

export async function deleteContactMessage(id: string) {
  await prisma.contactMessage.delete({ where: { id } });
  return { message: 'Contact message deleted successfully' };
}

