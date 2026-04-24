import { z } from 'zod';
import { multilingualField } from './auth.validation';

export const createBlogPostSchema = z.object({
  title: multilingualField,
  content: multilingualField,
  excerpt: multilingualField.optional(),
  slug: z.string().min(1, 'Slug is required'),
  coverImage: z.string().url().optional(),
  isPublished: z.boolean().optional(),
});

export const updateBlogPostSchema = createBlogPostSchema.partial();

export type CreateBlogPostInput = z.infer<typeof createBlogPostSchema>;
export type UpdateBlogPostInput = z.infer<typeof updateBlogPostSchema>;

