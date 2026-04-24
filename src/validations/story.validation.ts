import { z } from 'zod';
import { multilingualField } from './auth.validation';

/** Supported locale keys for story JSON fields (en, ar, fr, es, de, it). */
export const STORY_LOCALES = ['en', 'ar', 'fr', 'es', 'de', 'it'] as const;
export type StoryLocale = (typeof STORY_LOCALES)[number];

const optionalBooleanFromQuery = z
  .union([z.literal('true'), z.literal('false'), z.boolean()])
  .optional()
  .transform((v) => v === true || v === 'true');

export const createStorySchema = z.object({
  title: multilingualField,
  content: multilingualField,
  description: multilingualField.optional(),
  coverImage: z.string().url().optional(),
  isPublished: z.boolean().optional(),
});

export const updateStorySchema = createStorySchema.partial();

export const listStoriesQuerySchema = z.object({
  lang: z.enum(STORY_LOCALES).optional(),
  /** When `true`, only admin/editor with a valid JWT may list unpublished stories. */
  all: optionalBooleanFromQuery,
});

export const getStoryQuerySchema = z.object({
  lang: z.enum(STORY_LOCALES).optional(),
  /** Staff-only: when `true`, do not increment the views counter (preview). */
  preview: optionalBooleanFromQuery,
});

export const storyIdParamsSchema = z.object({
  id: z.string().uuid('Invalid story id'),
});

export type CreateStoryInput = z.infer<typeof createStorySchema>;
export type UpdateStoryInput = z.infer<typeof updateStorySchema>;
export type ListStoriesQuery = z.infer<typeof listStoriesQuerySchema>;
export type GetStoryQuery = z.infer<typeof getStoryQuerySchema>;
