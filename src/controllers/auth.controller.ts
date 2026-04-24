import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import * as authService from '../services/auth.service';
import { RegisterInput, LoginInput } from '../validations/auth.validation';

export async function register(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = req.body as RegisterInput;
    const result = await authService.register(data);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function login(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = req.body as LoginInput;
    const result = await authService.login(data);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function getProfile(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.id;
    const user = await authService.getProfile(userId);
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}
