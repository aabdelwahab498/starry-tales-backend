import { z } from 'zod';

export const generateAIStorySchema = z.object({
  character: z.string().min(1, 'Character is required'),
  ageRange: z.string().min(1, 'Age range is required'),
  theme: z.string().min(1, 'Theme is required'),
  language: z.string().min(1, 'Language is required'),
});

export type GenerateAIStoryInput = z.infer<typeof generateAIStorySchema>;

