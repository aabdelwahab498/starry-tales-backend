import jwt from 'jsonwebtoken';
import { UserRole } from '../generated/prisma/client';
import { env } from '../config/env';
import { JwtPayload } from '../types';

const ALLOWED_ROLES = new Set<UserRole>([
  UserRole.admin,
  UserRole.editor,
  UserRole.user,
]);

export function generateToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export function verifyToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload & {
    id?: unknown;
    email?: unknown;
    role?: unknown;
  };

  if (
    typeof decoded.id !== 'string' ||
    typeof decoded.email !== 'string' ||
    typeof decoded.role !== 'string' ||
    !ALLOWED_ROLES.has(decoded.role as UserRole)
  ) {
    throw new jwt.JsonWebTokenError('Invalid token payload');
  }

  return {
    id: decoded.id,
    email: decoded.email,
    role: decoded.role as UserRole,
  };
}
