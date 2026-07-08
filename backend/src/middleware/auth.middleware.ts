// ─── Authentication Middleware ────────────────────────────────────────────────
// Verifies Firebase ID tokens from the Authorization header.
// Attaches decoded user (uid + role) to req.user.

import type { Request, Response, NextFunction } from 'express';
import { auth } from '../config/firebase';
import { UnauthorizedError, ForbiddenError } from '../shared/errors';
import { createLogger } from '../shared/logger';
import type { AuthenticatedRequest } from '../shared/types';

const logger = createLogger('auth.middleware');

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedError('Authentication required');
    }

    const idToken = authHeader.slice(7);

    const decoded = await auth.verifyIdToken(idToken);

    (req as AuthenticatedRequest).user = {
      id: decoded.uid,
      role: (decoded.role as string) ?? 'user',
    };

    next();
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      next(err);
    } else {
      logger.warn('Firebase token verification failed', { error: err });
      next(new UnauthorizedError('Invalid or expired token'));
    }
  }
};

export const requireRole = (...roles: string[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const authReq = req as AuthenticatedRequest;

    if (!authReq.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    if (!roles.includes(authReq.user.role)) {
      logger.warn('Forbidden access attempt', {
        userId: authReq.user.id,
        requiredRoles: roles,
        userRole: authReq.user.role,
      });
      return next(new ForbiddenError());
    }

    next();
  };

export const optionalAuthenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return next();
  }

  try {
    const decoded = await auth.verifyIdToken(authHeader.slice(7));
    (req as AuthenticatedRequest).user = {
      id: decoded.uid,
      role: (decoded.role as string) ?? 'user',
    };
  } catch {
    // Invalid token on optional route — silently ignore
  }

  next();
};
