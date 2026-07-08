// ─── Environment Configuration ────────────────────────────────────────────────
// Validates all required env vars at startup using Zod.
// The app will throw and refuse to start if any required variable is missing
// or invalid — far better than a silent misconfiguration in production.

// Load .env before anything else reads process.env
// dotenv is a dependency of ts-node-dev; no separate install needed.
import * as dotenv from 'dotenv';
import * as path from 'path';
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import { z } from 'zod';

const envSchema = z.object({
  // Server
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z
    .string()
    .regex(/^\d+$/, 'PORT must be a number')
    .transform(Number)
    .default('3001'),

  // CORS — comma-separated list of allowed origins, e.g.:
  //   http://localhost:5173,https://mindbridge-ai.vercel.app
  FRONTEND_URL: z
    .string()
    .min(1, 'FRONTEND_URL is required')
    .default('http://localhost:5173'),

  // Firebase Admin SDK
  FIREBASE_PROJECT_ID: z.string().min(1, 'FIREBASE_PROJECT_ID is required'),
  FIREBASE_CLIENT_EMAIL: z.string().email('FIREBASE_CLIENT_EMAIL must be a valid email'),
  FIREBASE_PRIVATE_KEY: z.string().min(1, 'FIREBASE_PRIVATE_KEY is required'),

  // Gemini (optional in Phase 1 — required in Phase 2)
  GEMINI_API_KEY: z.string().optional(),
});

// Parse and validate — throws ZodError with a clear message on failure
const _parsed = envSchema.safeParse(process.env);

if (!_parsed.success) {
  console.error('❌  Invalid environment variables:');
  _parsed.error.issues.forEach((issue) => {
    const path = issue.path.join('.').replace(/[\r\n]/g, ' ');
    const message = issue.message.replace(/[\r\n]/g, ' ');
    console.error(`   • ${path}: ${message}`);
  });
  process.exit(1);
}

export const env = _parsed.data;

// Convenience boolean
export const isDev = env.NODE_ENV === 'development';
export const isProd = env.NODE_ENV === 'production';
export const isTest = env.NODE_ENV === 'test';
