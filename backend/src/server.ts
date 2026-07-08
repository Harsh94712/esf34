// ─── Server Entry Point ───────────────────────────────────────────────────────
// Responsible for:
//   1. Importing env first (validates all env vars before anything else runs)
//   2. Connecting to the database
//   3. Starting the HTTP server
//   4. Graceful shutdown on SIGTERM / SIGINT

import './config/env'; // Must be first — exits the process on invalid env
import { createServer } from 'http';
import app from './app';
import './config/firebase'; // Initialise Firebase Admin SDK
import { env } from './config/env';
import { logger } from './shared/logger';

const server = createServer(app);

// ─── Startup ──────────────────────────────────────────────────────────────────

const start = async (): Promise<void> => {
  try {
    server.listen(env.PORT, () => {
      logger.info(`MindBridge API running`, {
        port: env.PORT,
        env: env.NODE_ENV,
        url: `http://localhost:${env.PORT}`,
      });
    });
  } catch (err) {
    logger.error('Failed to start server', { error: err });
    process.exit(1);
  }
};

// ─── Graceful Shutdown ────────────────────────────────────────────────────────
// Allows in-flight requests to complete before the process exits.
// Important for zero-downtime deployments (e.g. Railway rolling restarts).

const shutdown = async (signal: string): Promise<void> => {
  // Sanitize signal name before logging to satisfy log-injection rules
  const safeSignal = signal.replace(/[^A-Z0-9_]/g, '');
  logger.info(`${safeSignal} received — shutting down gracefully`);

  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });

  // Force exit if graceful shutdown takes longer than 10 seconds
  setTimeout(() => {
    logger.error('Graceful shutdown timed out — forcing exit');
    process.exit(1);
  }, 10_000);
};

process.on('SIGTERM', () => { void shutdown('SIGTERM'); });
process.on('SIGINT', () => { void shutdown('SIGINT'); });

// ─── Unhandled Rejections + Exceptions ───────────────────────────────────────
// Log and exit — these represent bugs, not operational errors

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', { reason });
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception', { message: err.message, stack: err.stack });
  process.exit(1);
});

void start();
