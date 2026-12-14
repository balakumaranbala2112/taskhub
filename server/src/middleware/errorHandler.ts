import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { AppError, type ValidationFieldError } from '../utils/AppError.ts';

function formatZodIssues(err: ZodError): ValidationFieldError[] {
  return err.issues.map((issue) => ({
    field: issue.path.join('.') || 'body',
    message: issue.message,
  }));
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(AppError.notFound(`Route not found: ${req.method} ${req.originalUrl}`, 'ROUTE_NOT_FOUND'));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (res.headersSent) {
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      error: err.message,
      code: err.code,
      ...(err.errors && err.errors.length > 0 ? { errors: err.errors } : {}),
      ...(err.details !== undefined ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof ZodError) {
    const errors = formatZodIssues(err);
    const message = errors[0]?.message ?? 'Validation failed';
    res.status(400).json({
      success: false,
      message,
      error: message,
      code: 'VALIDATION_ERROR',
      errors,
    });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const errors: ValidationFieldError[] = Object.entries(err.errors).map(([field, item]) => ({
      field,
      message: item.message,
    }));
    const message = errors[0]?.message ?? 'Database validation failed';
    res.status(400).json({
      success: false,
      message,
      error: message,
      code: 'VALIDATION_ERROR',
      errors,
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    const message = `Invalid identifier for ${err.path}`;
    res.status(400).json({
      success: false,
      message,
      error: message,
      code: 'INVALID_ID',
      errors: [{ field: err.path, message }],
    });
    return;
  }

  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: number }).code === 11000
  ) {
    const message = 'A record with these unique fields already exists.';
    res.status(409).json({
      success: false,
      message,
      error: message,
      code: 'DUPLICATE_KEY',
    });
    return;
  }

  if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
    const message = 'Malformed JSON request body.';
    res.status(400).json({
      success: false,
      message,
      error: message,
      code: 'INVALID_JSON',
    });
    return;
  }

  const isProduction = process.env.NODE_ENV === 'production';
  console.error('[Server Error]', err);
  const message = isProduction
    ? 'An unexpected internal error occurred.'
    : err instanceof Error
      ? err.message
      : 'Internal server error';

  res.status(500).json({
    success: false,
    message,
    error: message,
    code: 'INTERNAL_ERROR',
  });
}
