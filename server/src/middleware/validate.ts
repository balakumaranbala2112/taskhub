import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { ZodType } from 'zod';
import { AppError, type ValidationFieldError } from '../utils/AppError.ts';

function toFieldErrors(
  issues: Array<{ path: PropertyKey[]; message: string }>,
  fallbackField: string
): ValidationFieldError[] {
  return issues.map((issue) => ({
    field: issue.path.map(String).join('.') || fallbackField,
    message: issue.message,
  }));
}

export function validateBody<T>(schema: ZodType<T>): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const errors = toFieldErrors(parsed.error.issues, 'body');
      const firstMessage = errors[0]?.message ?? 'Invalid request payload';
      next(AppError.badRequest(firstMessage, undefined, 'VALIDATION_ERROR', errors));
      return;
    }
    req.body = parsed.data;
    next();
  };
}

export function validateParams<T>(schema: ZodType<T>): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.params);
    if (!parsed.success) {
      const errors = toFieldErrors(parsed.error.issues, 'params');
      const firstMessage = errors[0]?.message ?? 'Invalid route parameter';
      next(AppError.badRequest(firstMessage, undefined, 'INVALID_ID', errors));
      return;
    }
    next();
  };
}

export function validateQuery<T>(schema: ZodType<T>): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.query);
    if (!parsed.success) {
      const errors = toFieldErrors(parsed.error.issues, 'query');
      const firstMessage = errors[0]?.message ?? 'Invalid query parameters';
      next(AppError.badRequest(firstMessage, undefined, 'VALIDATION_ERROR', errors));
      return;
    }
    next();
  };
}
