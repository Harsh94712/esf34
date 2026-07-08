// ─── Users Controller ─────────────────────────────────────────────────────────

import type { Response, NextFunction } from 'express';
import type { AuthenticatedRequest } from '../../shared/types';
import * as usersService from './users.service';
import { sendSuccess, sendNoContent } from '../../shared/response';

export const getProfile = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const user = await usersService.getProfile(req.user.id);
    sendSuccess(res, { user });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const user = await usersService.updateProfile(
      req.user.id,
      req.body as Parameters<typeof usersService.updateProfile>[1],
    );
    sendSuccess(res, { user }, 200, 'Profile updated successfully');
  } catch (err) {
    next(err);
  }
};

export const deleteAccount = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    await usersService.deleteAccount(req.user.id);
    sendNoContent(res);
  } catch (err) {
    next(err);
  }
};
