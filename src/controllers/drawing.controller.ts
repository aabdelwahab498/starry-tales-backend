import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../types';
import * as drawingService from '../services/drawing.service';
import { CreateDrawingEntryInput, VoteInput } from '../validations/drawing.validation';

export async function createDrawingEntry(req: AuthenticatedRequest, res: Response) {
  const userId = req.user!.id;
  const data = req.body as CreateDrawingEntryInput;
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';
  const entry = await drawingService.createDrawingEntry(userId, data, imageUrl);
  res.status(201).json({ success: true, data: entry });
}

export async function getDrawingEntries(_req: Request, res: Response) {
  const entries = await drawingService.getDrawingEntries();
  res.status(200).json({ success: true, data: entries });
}

export async function getDrawingEntryById(req: Request, res: Response) {
  const { id } = req.params;
  const entry = await drawingService.getDrawingEntryById(id);
  res.status(200).json({ success: true, data: entry });
}

export async function voteForEntry(req: AuthenticatedRequest, res: Response) {
  const userId = req.user!.id;
  const data = req.body as VoteInput;
  const vote = await drawingService.voteForEntry(userId, data.entryId);
  res.status(201).json({ success: true, data: vote });
}

export async function getLeaderboard(_req: Request, res: Response) {
  const leaderboard = await drawingService.getLeaderboard();
  res.status(200).json({ success: true, data: leaderboard });
}

