// ─── HTTP Request Logger Middleware ───────────────────────────────────────────
// Uses morgan with a custom token to write structured request logs via Winston.
// Auth route bodies are never logged (no passwords or tokens in logs).

import morgan from 'morgan';
import { logger } from '../shared/logger';
import { isDev } from '../config/env';

// Sanitize log messages to prevent log injection (CWE-117).
// Strips newline and carriage-return characters that could forge log entries.
const sanitize = (value: string): string => value.replace(/[\r\n]/g, ' ');

// Pipe morgan output into Winston
const stream = {
  write: (message: string): void => {
    logger.http(sanitize(message.trim()));
  },
};

// Skip logging for health check endpoint to reduce noise
const skip = (req: import('express').Request): boolean =>
  req.path === '/health' || req.path === '/api/v1/health';

export const requestLogger = morgan(
  isDev ? 'dev' : ':remote-addr :method :url :status :res[content-length] - :response-time ms',
  { stream, skip },
);
