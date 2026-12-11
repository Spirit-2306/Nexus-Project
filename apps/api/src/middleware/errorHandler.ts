import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { logger } from '../utils/logger';
import { config } from '../config';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (config.nodeEnv === 'development') {
    logger.error(err.message, err.stack);
  }

  // Zod validation errors
  if (err instanceof ZodError) {
    const details: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const path = issue.path.join('.');
      if (!details[path]) {
        details[path] = [];
      }
      details[path].push(issue.message);
    }
    res.status(400).json({
      message: 'Validation error',
      code: 'VALIDATION_ERROR',
      details,
    });
    return;
  }

  // Prisma known request errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002': {
        const target = (err.meta?.target as string[]) || [];
        res.status(409).json({
          message: `Unique constraint violation on: ${target.join(', ')}`,
          code: 'CONFLICT',
        });
        return;
      }
      case 'P2025':
        res.status(404).json({
          message: 'Record not found',
          code: 'NOT_FOUND',
        });
        return;
      case 'P2003':
        res.status(400).json({
          message: 'Foreign key constraint failed',
          code: 'BAD_REQUEST',
        });
        return;
      default:
        res.status(400).json({
          message: err.message,
          code: err.code,
        });
        return;
    }
  }

  // Generic error
  res.status(500).json({
    message: config.nodeEnv === 'development' ? err.message : 'Internal server error',
    code: 'INTERNAL_ERROR',
  });
}
