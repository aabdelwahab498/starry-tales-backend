import { z } from 'zod';

export const createDrawingEntrySchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
});

export const voteSchema = z.object({
  entryId: z.string().uuid('Invalid entry ID'),
});

export type CreateDrawingEntryInput = z.infer<typeof createDrawingEntrySchema>;
export type VoteInput = z.infer<typeof voteSchema>;

