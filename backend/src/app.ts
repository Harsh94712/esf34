// ─── Express Application ──────────────────────────────────────────────────────
// Configures all middleware, mounts all routers, and registers error handlers.
// Kept separate from server.ts so the app can be imported in tests without
// binding to a port.

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';

import { env } from './config/env';
import { requestLogger } from './middleware/requestLogger.middleware';
import { generalRateLimiter } from './middleware/rateLimit.middleware';
import { authenticate } from './middleware/auth.middleware';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import { sendSuccess } from './shared/response';

// ─── Route imports ────────────────────────────────────────────────────────────
import authRoutes from './modules/auth/auth.routes';
import usersRoutes from './modules/users/users.routes';

const app = express();

// ─── Security Headers ─────────────────────────────────────────────────────────
// Helmet sets sensible HTTP security headers (CSP, HSTS, X-Frame-Options, etc.)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // allows frontend on a different origin
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"], // needed for inline styles in error pages
        imgSrc: ["'self'", 'data:', 'https:'],
        scriptSrc: ["'self'"],
      },
    },
  }),
);

// ─── CORS ─────────────────────────────────────────────────────────────────────
// FRONTEND_URL may be a comma-separated list of origins, e.g.:
//   "http://localhost:5173,https://mindbridge-ai.vercel.app"
// This lets the same backend serve both local dev and the Vercel deployment
// without changing env vars between environments.
const ALLOWED_ORIGINS: Set<string> = new Set(
  env.FRONTEND_URL.split(',').map((o) => o.trim()).filter(Boolean),
);

app.use(
  cors({
    origin: (incomingOrigin, callback) => {
      // Allow server-to-server requests (no Origin header)
      if (!incomingOrigin) return callback(null, true);
      if (ALLOWED_ORIGINS.has(incomingOrigin)) return callback(null, true);
      callback(new Error(`CORS: origin '${incomingOrigin}' not allowed`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['RateLimit-Limit', 'RateLimit-Remaining', 'RateLimit-Reset'],
  }),
);

// ─── Compression ──────────────────────────────────────────────────────────────
app.use(compression());

// ─── Body Parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// ─── HTTP Request Logging ─────────────────────────────────────────────────────
app.use(requestLogger);

// ─── Global Rate Limiting ─────────────────────────────────────────────────────
// Applied to all /api routes. Auth routes get an additional stricter limiter.
app.use('/api', generalRateLimiter);

// ─── Health Check ─────────────────────────────────────────────────────────────
// No auth, no rate limit — used by load balancers and uptime monitors
app.get('/health', (_req, res) => {
  sendSuccess(res, {
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
    version: '1.0.0',
  });
});

app.get('/api/v1/health', (_req, res) => {
  sendSuccess(res, {
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// ─── Public Routes (no auth required) ────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);

// ─── Protected Routes (Firebase token required) ──────────────────────────────
app.use('/api/v1/users', authenticate, usersRoutes);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
// Must come after all routes
app.use(notFoundHandler);

// ─── Global Error Handler ─────────────────────────────────────────────────────
// Must be the last middleware (4 arguments signals Express this is an error handler)
app.use(errorHandler);

export default app;
