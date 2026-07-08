// ─── Auth Routes ─────────────────────────────────────────────────────────────
// Security note: CSRF protection is not required here. All endpoints require
// a Firebase Bearer token in the Authorization header. Bearer token APIs are
// inherently CSRF-safe because browsers cannot attach custom headers in
// cross-origin requests without an explicit CORS preflight (CWE-352 N/A).
import { Router } from 'express';
import * as authController from './auth.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();

/**
 * POST /api/v1/auth/sync
 * Called after Firebase sign-in to sync user profile into Firestore.
 * Requires: Authorization: Bearer <firebase_id_token>
 */
router.post('/sync', authenticate, authController.syncUser);

/**
 * GET /api/v1/auth/me
 * Returns the authenticated user's Firestore profile.
 */
router.get('/me', authenticate, authController.getProfile);

export default router;
