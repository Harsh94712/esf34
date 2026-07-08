// ─── Winston Logger ───────────────────────────────────────────────────────────
// Structured JSON logging in production; pretty-printed in development.
// PII rule: never log request bodies on auth routes (enforced in middleware).

import winston from 'winston';
import { env, isDev } from '../config/env';

const { combine, timestamp, errors, json, colorize, printf } = winston.format;

// Development: human-readable coloured output
const devFormat = combine(
  colorize({ all: true }),
  timestamp({ format: 'HH:mm:ss' }),
  errors({ stack: true }),
  printf(({ level, message, timestamp: ts, stack, ...meta }) => {
    const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    return `${String(ts)} [${level}]: ${String(message)}${stack ? `\n${String(stack)}` : ''}${metaStr}`;
  }),
);

// Production: structured JSON (ready for log aggregators like CloudWatch, Datadog)
const prodFormat = combine(
  timestamp(),
  errors({ stack: true }),
  json(),
);

export const logger = winston.createLogger({
  level: isDev ? 'debug' : 'info',
  format: isDev ? devFormat : prodFormat,
  defaultMeta: { service: 'mindbridge-backend', env: env.NODE_ENV },
  transports: [
    new winston.transports.Console(),
  ],
  // Prevent winston from exiting on uncaught exceptions — handled separately
  exitOnError: false,
});

// Convenience child logger factory — attaches a module label to each log entry
export const createLogger = (module: string): winston.Logger =>
  logger.child({ module });
