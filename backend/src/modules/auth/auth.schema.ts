// ─── Auth Validation Schemas ──────────────────────────────────────────────────
// Firebase handles credential validation. These schemas are kept for any
// backend-side body validation that may still be needed.

import { z } from 'zod';

export const syncUserSchema = z.object({
  body: z.object({}),
});

export type SyncUserInput = z.infer<typeof syncUserSchema>['body'];
