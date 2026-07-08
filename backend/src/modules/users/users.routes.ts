// ─── Users Routes ─────────────────────────────────────────────────────────────
// Security note: CSRF protection is not required here. All endpoints require
// a Firebase Bearer token in the Authorization header. Bearer token APIs are
// inherently CSRF-safe because browsers cannot attach custom headers in
// cross-origin requests without an explicit CORS preflight (CWE-352 N/A).

import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import * as usersController from './users.controller';
import { validate } from '../../middleware/validate.middleware';
import { updateProfileSchema } from './users.schema';
import type { AuthenticatedRequest } from '../../shared/types';

const router = Router();

const asAuth = (
  handler: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>,
) => (req: Request, res: Response, next: NextFunction): void => {
  handler(req as AuthenticatedRequest, res, next).catch(next);
};

// GET /api/v1/users/me
router.get('/me', asAuth(usersController.getProfile));

// PATCH /api/v1/users/me
router.patch('/me', validate(updateProfileSchema), asAuth(usersController.updateProfile));

// DELETE /api/v1/users/me
router.delete('/me', asAuth(usersController.deleteAccount));

export default router;
