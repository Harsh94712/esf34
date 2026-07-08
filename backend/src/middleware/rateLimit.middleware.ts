// ─── Rate Limiting Middleware ─────────────────────────────────────────────────
// Two limiters:
//   generalRateLimiter  — applied globally to all /api routes
//   authRateLimiter     — stricter, applied only to /auth/* routes
//
// Both use in-memory storage (express-rate-limit default), which is fine for a
// single-process deployment. A Redis store (rate-limit-redis) can be swapped in
// transparently for multi-instance deployments in a later phase.

import rateLimit from 'express-rate-limit';
import { sendError } from '../shared/response';
import type { Request, Response } from 'express';

// ─── Shared handler ───────────────────────────────────────────────────────────

const rateLimitHandler = (_req: Request, res: Response): void => {
  sendError(
    res,
    429,
    'Too many requests. Please slow down and try again later.',
    'RATE_LIMIT_EXCEEDED',
  );
};

// ─── General limiter ──────────────────────────────────────────────────────────
// 100 requests per 15 minutes per IP — covers all API routes

export const generalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,    // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false,     // Disable the `X-RateLimit-*` headers
  handler: rateLimitHandler,
  // Skip rate limiting in test environment
  skip: () => process.env['NODE_ENV'] === 'test',
});

// ─── Auth limiter ─────────────────────────────────────────────────────────────
// 10 requests per 15 minutes per IP — tighter window for auth endpoints
// Protects against brute-force attacks on login and OTP endpoints

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
  skip: () => process.env['NODE_ENV'] === 'test',
  // Custom key: IP + route path — avoids one IP exhausting the limit across all auth routes
  keyGenerator: (req) => `${req.ip ?? 'unknown'}:${req.path}`,
});

// ─── Forgot-password limiter ──────────────────────────────────────────────────
// 3 requests per hour per IP — OTP emails are expensive and abuse-prone

export const forgotPasswordRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req: Request, res: Response): void => {
    sendError(
      res,
      429,
      'Too many password reset attempts. Please wait an hour before trying again.',
      'RATE_LIMIT_EXCEEDED',
    );
  },
  skip: () => process.env['NODE_ENV'] === 'test',
});
