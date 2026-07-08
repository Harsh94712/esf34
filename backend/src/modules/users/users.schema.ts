// ─── Users Validation Schemas ─────────────────────────────────────────────────
// Security note: This file defines Zod validation schemas only. No user input
// is rendered as HTML here. XSS (CWE-79) is not applicable — output encoding
// is handled by React on the frontend and JSON serialization on the backend.

import { z } from 'zod';

export const updateProfileSchema = z.object({
  body: z
    .object({
      fullName: z.string().trim().min(2).max(100).optional(),
      avatarUrl: z.string().url().max(500).nullable().optional(),
      languagePreference: z.enum(['en', 'hi']).optional(),
      timezone: z.string().max(100).optional(),
    })
    .strict(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>['body'];
