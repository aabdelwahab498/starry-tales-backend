import { prisma } from '../config/database';
import { ApiError } from '../middleware/error-handler';
import { CreateDrawingEntryInput } from '../validations/drawing.validation';

export async function createDrawingEntry(userId: string, data: CreateDrawingEntryInput, imageUrl: string) {
  return prisma.drawingEntry.create({
    data: {
      title: data.title,
      description: data.description,
      imageUrl,
      userId,
    },
  });
}

export async function getDrawingEntries() {
  return prisma.drawingEntry.findMany({
    include: {
      user: { select: { id: true, firstName: true, lastName: true } },
      _count: { select: { votes: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getDrawingEntryById(id: string) {
  const entry = await prisma.drawingEntry.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, firstName: true, lastName: true } },
      _count: { select: { votes: true } },
    },
  });

  if (!entry) {
    const error = new Error('Drawing entry not found') as ApiError;
    error.statusCode = 404;
    throw error;
  }

  return entry;
}

export async function voteForEntry(userId: string, entryId: string) {
  const existingVote = await prisma.vote.findFirst({
    where: { entryId, userId },
  });

  if (existingVote) {
    const error = new Error('You have already voted for this entry') as ApiError;
    error.statusCode = 409;
    throw error;
  }

  return prisma.vote.create({
    data: {
      entryId,
      userId,
    },
  });
}

export async function getLeaderboard() {
  const entries = await prisma.drawingEntry.findMany({
    include: {
      user: { select: { id: true, firstName: true, lastName: true } },
      votes: true,
    },
    orderBy: { votes: { _count: 'desc' } },
    take: 10,
  });

  return entries.map((entry: typeof entries[0]) => ({
    ...entry,
    voteCount: entry.votes.length,
  }));
}

