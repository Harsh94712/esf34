// ─── Auth Controller ──────────────────────────────────────────────────────────
// Firebase handles sign-in/sign-up on the frontend.
// This controller handles post-auth profile sync and profile retrieval.

import type { Request, Response, NextFunction } from 'express';
import * as authService from './auth.service';
import { sendSuccess } from '../../shared/response';
import type { AuthenticatedRequest } from '../../shared/types';

// Called after Firebase sign-in to sync/create Firestore profile
export const syncUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = (req as AuthenticatedRequest).user!;
    const user = await authService.syncUser(id);
    sendSuccess(res, { user }, 200, 'User synced');
  } catch (err) {
    next(err);
  }
};

export const getProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = (req as AuthenticatedRequest).user!;
    const user = await authService.getProfile(id);
    sendSuccess(res, { user });
  } catch (err) {
    next(err);
  }
};
