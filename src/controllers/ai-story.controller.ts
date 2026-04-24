import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../types';
import * as aiStoryService from '../services/ai-story.service';
import { GenerateAIStoryInput } from '../validations/ai-story.validation';

export async function generateStory(req: Request, res: Response) {
  const data = req.body as GenerateAIStoryInput;
  const userId = (req as AuthenticatedRequest).user?.id;
  const story = await aiStoryService.generateAndSaveStory(data, userId);
  res.status(201).json({ success: true, data: story });
}

export async function getAIStories(req: Request, res: Response) {
  const userId = (req as AuthenticatedRequest).user?.id;
  const stories = await aiStoryService.getAIStories(userId);
  res.status(200).json({ success: true, data: stories });
}

export async function getAIStoryById(req: Request, res: Response) {
  const { id } = req.params;
  const story = await aiStoryService.getAIStoryById(id);
  if (!story) {
    res.status(404).json({ success: false, error: 'AI story not found' });
    return;
  }
  res.status(200).json({ success: true, data: story });
}

