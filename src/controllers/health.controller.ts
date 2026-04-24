import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';

export type HealthStatus = 'ok' | 'error';

export type DatabaseHealthStatus = 'connected' | 'disconnected';

export interface HealthResponse {
  status: HealthStatus;
  server: 'running';
  database: DatabaseHealthStatus;
  uptime: number;
  timestamp: string;
}

export async function getHealth(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let database: DatabaseHealthStatus = 'disconnected';

    try {
      await prisma.$queryRaw`SELECT 1`;
      database = 'connected';
    } catch {
      database = 'disconnected';
    }

    const payload: HealthResponse = {
      status: database === 'connected' ? 'ok' : 'error',
      server: 'running',
      database,
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };

    res.status(database === 'connected' ? 200 : 503).json(payload);
  } catch (err) {
    next(err);
  }
}
