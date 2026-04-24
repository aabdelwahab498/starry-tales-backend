import { Prisma } from '../generated/prisma/client';
import { prisma } from '../config/database';
import { CreateStoryInput, UpdateStoryInput, StoryLocale } from '../validations/story.validation';
import { ApiError } from '../middleware/error-handler';
import { UserRole } from '../types';

const authorSelect = { id: true, firstName: true, lastName: true, email: true } as const;

const storyInclude = {
  author: { select: authorSelect },
} satisfies Prisma.StoryInclude;

type StoryWithAuthor = Prisma.StoryGetPayload<{ include: typeof storyInclude }>;

function isStaff(role: UserRole | undefined): boolean {
  return role === UserRole.admin || role === UserRole.editor;
}

function asLocaleRecord(value: unknown): Record<string, string> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, string>;
  }
  return {};
}

function localizedString(value: unknown, lang: StoryLocale): string {
  const record = asLocaleRecord(value);
  const raw = record[lang] ?? record.en;
  return raw != null ? String(raw) : '';
}

function projectStoryLocales<T extends StoryWithAuthor>(story: T, lang: StoryLocale): T {
  return {
    ...story,
    title: localizedString(story.title, lang) as unknown as typeof story.title,
    content: localizedString(story.content, lang) as unknown as typeof story.content,
    description: (story.description == null
      ? null
      : localizedString(story.description, lang)) as unknown as typeof story.description,
  };
}

function notFound(): ApiError {
  const error = new Error('Story not found') as ApiError;
  error.statusCode = 404;
  return error;
}

export async function createStory(userId: string, data: CreateStoryInput) {
  return prisma.story.create({
    data: {
      ...data,
      authorId: userId,
    },
    include: storyInclude,
  });
}

export type ListStoriesOptions = {
  /** When false, only published stories (public catalogue). */
  includeUnpublished: boolean;
  language?: StoryLocale;
};

export async function listStories(options: ListStoriesOptions): Promise<StoryWithAuthor[]> {
  const where: Prisma.StoryWhereInput = options.includeUnpublished ? {} : { isPublished: true };

  const stories = await prisma.story.findMany({
    where,
    include: storyInclude,
    orderBy: { createdAt: 'desc' },
  });

  if (!options.language) {
    return stories;
  }

  return stories.map((s) => projectStoryLocales(s, options.language!));
}

export type GetStoryByIdOptions = {
  requesterRole?: UserRole;
  incrementViews: boolean;
  language?: StoryLocale;
};

export async function getStoryById(id: string, options: GetStoryByIdOptions): Promise<StoryWithAuthor> {
  const canSeeUnpublished = isStaff(options.requesterRole);

  const story = await prisma.$transaction(async (tx) => {
    const existing = await tx.story.findUnique({
      where: { id },
      include: storyInclude,
    });

    if (!existing) {
      throw notFound();
    }

    if (!existing.isPublished && !canSeeUnpublished) {
      throw notFound();
    }

    if (existing.isPublished && options.incrementViews) {
      return tx.story.update({
        where: { id },
        data: { views: { increment: 1 } },
        include: storyInclude,
      });
    }

    return existing;
  });

  if (options.language) {
    return projectStoryLocales(story, options.language);
  }

  return story;
}

export async function updateStory(id: string, data: UpdateStoryInput) {
  await prisma.story.findUnique({ where: { id } }).then((row) => {
    if (!row) throw notFound();
  });

  return prisma.story.update({
    where: { id },
    data,
    include: storyInclude,
  });
}

export async function deleteStory(id: string) {
  try {
    await prisma.story.delete({ where: { id } });
  } catch (e) {
    const err = e as { code?: string };
    if (err.code === 'P2025') {
      throw notFound();
    }
    throw e;
  }
  return { message: 'Story deleted successfully' };
}
