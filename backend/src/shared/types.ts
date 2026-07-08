// ─── Shared Application Types ─────────────────────────────────────────────────
import type { Request } from 'express';

// Extends Express Request with the authenticated user attached by auth middleware
export interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    role: string;
  };
}

// Safe user shape returned to clients
export interface SafeUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  languagePreference: string;
  timezone: string;
  role: string;
  provider: string;
  phoneNumber: string | null;
  isEmailVerified: boolean;
  lastLoginAt: Date;
  createdAt: Date;
  updatedAt?: Date;
}
