import { prisma } from '../config/database';
import { generateStory } from '../utils/ai-generator';
import { GenerateAIStoryInput } from '../validations/ai-story.validation';

export async function generateAndSaveStory(data: GenerateAIStoryInput, userId?: string) {
  const content = await generateStory({
    character: data.character,
    ageRange: data.ageRange,
    theme: data.theme,
    language: data.language,
  });

  const story = await prisma.aIStory.create({
    data: {
      character: data.character,
      ageRange: data.ageRange,
      theme: data.theme,
      language: data.language,
      content,
      userId: userId || null,
    },
  });

  return story;
}

export async function getAIStories(userId?: string) {
  const where = userId ? { userId } : {};
  return prisma.aIStory.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });
}

export async function getAIStoryById(id: string) {
  return prisma.aIStory.findUnique({ where: { id } });
}

