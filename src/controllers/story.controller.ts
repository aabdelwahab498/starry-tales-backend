import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
import * as storyService from '../services/story.service';
import {
  CreateStoryInput,
  UpdateStoryInput,
  listStoriesQuerySchema,
  getStoryQuerySchema,
  storyIdParamsSchema,
} from '../validations/story.validation';
import { UserRole } from '../types';

function validationError(res: Response, message: string, details?: string[]): void {
  res.status(400).json({
    success: false,
    error: message,
    ...(details?.length ? { details } : {}),
  });
}

function isStaff(role: UserRole | undefined): boolean {
  return role === UserRole.admin || role === UserRole.editor;
}

export async function createStory(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = req.user!.id;
  const data = req.body as CreateStoryInput;
  const story = await storyService.createStory(userId, data);
  res.status(201).json({ success: true, data: story });
}

export async function getStories(req: AuthenticatedRequest, res: Response): Promise<void> {
  const parsed = listStoriesQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    const details = parsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`);
    validationError(res, 'Validation failed', details);
    return;
  }

  const { lang, all } = parsed.data;
  const includeUnpublished = Boolean(all && isStaff(req.user?.role));

  const stories = await storyService.listStories({
    includeUnpublished,
    language: lang,
  });

  res.status(200).json({ success: true, data: stories });
}

export async function getStoryById(req: AuthenticatedRequest, res: Response): Promise<void> {
  const paramsParsed = storyIdParamsSchema.safeParse(req.params);
  if (!paramsParsed.success) {
    const details = paramsParsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`);
    validationError(res, 'Validation failed', details);
    return;
  }

  const queryParsed = getStoryQuerySchema.safeParse(req.query);
  if (!queryParsed.success) {
    const details = queryParsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`);
    validationError(res, 'Validation failed', details);
    return;
  }

  const { id } = paramsParsed.data;
  const { lang, preview } = queryParsed.data;

  const staff = isStaff(req.user?.role);
  const incrementViews = !preview || !staff;

  const story = await storyService.getStoryById(id, {
    requesterRole: req.user?.role,
    incrementViews,
    language: lang,
  });

  res.status(200).json({ success: true, data: story });
}

export async function updateStory(req: AuthenticatedRequest, res: Response): Promise<void> {
  const paramsParsed = storyIdParamsSchema.safeParse(req.params);
  if (!paramsParsed.success) {
    const details = paramsParsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`);
    validationError(res, 'Validation failed', details);
    return;
  }

  const data = req.body as UpdateStoryInput;
  const story = await storyService.updateStory(paramsParsed.data.id, data);
  res.status(200).json({ success: true, data: story });
}

export async function deleteStory(req: AuthenticatedRequest, res: Response): Promise<void> {
  const paramsParsed = storyIdParamsSchema.safeParse(req.params);
  if (!paramsParsed.success) {
    const details = paramsParsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`);
    validationError(res, 'Validation failed', details);
    return;
  }

  const result = await storyService.deleteStory(paramsParsed.data.id);
  res.status(200).json({ success: true, data: result });
}
