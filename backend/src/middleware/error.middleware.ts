// ─── Global Error Handler ─────────────────────────────────────────────────────
// The last middleware in the Express pipeline.
// Catches everything — operational errors (AppError) and programmer errors.
//
// Operational errors: safe to expose message + code to the client.
// Programmer errors:  log the full stack, return a generic 500 to the client.
//
// Database: Firestore (Firebase Admin SDK) — no Prisma, no PostgreSQL.

import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError, ValidationError } from '../shared/errors';
import { sendError } from '../shared/response';
import { createLogger } from '../shared/logger';
import { isDev } from '../config/env';

const logger = createLogger('error.middleware');

// Sanitize request-derived strings before logging to prevent log injection (CWE-117)
const s = (value: string): string => value.replace(/[\r\n]/g, ' ');

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void => {
  // ── 1. Known operational errors (thrown intentionally) ──────────────────────
  if (err instanceof AppError) {
    if (!err.isOperational) {
      logger.error('Programmer error (AppError, non-operational)', {
        message: s(err.message),
        stack:   s(err.stack ?? ''),
        path:    s(req.path),
        method:  s(req.method),
      });
    } else {
      logger.warn('Operational error', {
        code:       s(err.code),
        statusCode: err.statusCode,
        message:    s(err.message),
        path:       s(req.path),
      });
    }

    sendError(
      res,
      err.statusCode,
      err.message,
      err.code,
      err instanceof ValidationError ? err.details : undefined,
    );
    return;
  }

  // ── 2. Zod validation errors ──────────────────────────────────────────────
  if (err instanceof ZodError) {
    const details = err.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    sendError(res, 400, 'Validation failed', 'VALIDATION_ERROR', details);
    return;
  }

  // ── 3. Firebase Admin / Firestore errors ──────────────────────────────────
  // Firebase throws plain Error objects with a `code` string property
  // e.g. "auth/id-token-expired", "5 NOT_FOUND" (Firestore gRPC codes)
  if (err instanceof Error && 'code' in err) {
    const code = String((err as Error & { code: unknown }).code);
    const sanitizedCode = s(code);

    // Firestore "document not found" — gRPC code 5
    if (sanitizedCode.includes('NOT_FOUND') || sanitizedCode === '5') {
      sendError(res, 404, 'Resource not found', 'NOT_FOUND');
      return;
    }

    // Firebase Auth token errors — already handled by auth middleware,
    // but guard here as a safety net
    if (sanitizedCode.startsWith('auth/')) {
      sendError(res, 401, 'Authentication error', 'UNAUTHORIZED');
      return;
    }

    logger.warn('Firebase/external service error', {
      code: sanitizedCode,
      message: s(err.message),
      path: s(req.path),
    });
    sendError(res, 502, 'External service error', 'SERVICE_ERROR');
    return;
  }

  // ── 4. Unknown / programmer errors ────────────────────────────────────────
  const message = s(err instanceof Error ? err.message : 'Unknown error');
  const stack   = s(err instanceof Error ? (err.stack ?? '') : '');

  logger.error('Unhandled error', {
    message,
    stack,
    path:   s(req.path),
    method: s(req.method),
  });

  sendError(
    res,
    500,
    isDev ? message : 'An unexpected error occurred. Please try again later.',
    'INTERNAL_ERROR',
  );
};

// ─── 404 Not Found Handler ────────────────────────────────────────────────────
// Catches requests to routes that don't exist.
// Must be registered AFTER all routes in app.ts.

export const notFoundHandler = (req: Request, res: Response): void => {
  sendError(
    res,
    404,
    `Route ${req.method} ${req.path} not found`,
    'ROUTE_NOT_FOUND',
  );
};
