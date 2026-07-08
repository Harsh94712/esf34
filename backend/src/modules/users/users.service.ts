// ─── Users Service ────────────────────────────────────────────────────────────
// Firebase Auth handles passwords. This service manages Firestore user profiles.

import { auth, db } from '../../config/firebase';
import { createLogger } from '../../shared/logger';
import { NotFoundError } from '../../shared/errors';
import type { SafeUser } from '../../shared/types';
import type { UpdateProfileInput } from './users.schema';

const logger = createLogger('users.service');
const USERS_COLLECTION = 'users';

// ─── Get Profile ──────────────────────────────────────────────────────────────

const toDate = (value: any): Date => {
  if (!value) return new Date();
  if (value instanceof Date) return value;
  if (typeof value.toDate === 'function') return value.toDate(); // Handle Firestore Timestamps
  return new Date(value);
};

export const getProfile = async (userId: string): Promise<SafeUser> => {
  const doc = await db.collection(USERS_COLLECTION).doc(userId).get();

  if (!doc.exists) {
    throw new NotFoundError('User');
  }

  const data = doc.data() as Partial<SafeUser>;
  const firebaseUser = await auth.getUser(userId);
  const provider = firebaseUser.providerData.length > 0 
    ? firebaseUser.providerData[0]?.providerId ?? 'password'
    : 'password';

  return {
    id: userId,
    email: data.email ?? firebaseUser.email ?? '',
    fullName: data.fullName ?? firebaseUser.displayName ?? 'User',
    avatarUrl: data.avatarUrl ?? null,
    languagePreference: data.languagePreference ?? 'en',
    timezone: data.timezone ?? 'Asia/Kolkata',
    role: data.role ?? 'user',
    provider: data.provider ?? provider,
    phoneNumber: data.phoneNumber ?? firebaseUser.phoneNumber ?? null,
    isEmailVerified: data.isEmailVerified ?? firebaseUser.emailVerified,
    lastLoginAt: toDate(data.lastLoginAt),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
};

// ─── Update Profile ───────────────────────────────────────────────────────────

export const updateProfile = async (
  userId: string,
  input: UpdateProfileInput,
): Promise<SafeUser> => {
  const docRef = db.collection(USERS_COLLECTION).doc(userId);
  const doc = await docRef.get();

  if (!doc.exists) {
    throw new NotFoundError('User');
  }

  const updates: Partial<SafeUser> & { updatedAt: Date } = { updatedAt: new Date() };
  if (input.fullName !== undefined) updates.fullName = input.fullName;
  if (input.avatarUrl !== undefined) updates.avatarUrl = input.avatarUrl;
  if (input.languagePreference !== undefined) updates.languagePreference = input.languagePreference;
  if (input.timezone !== undefined) updates.timezone = input.timezone;

  await docRef.update(updates);

  // Sync Firebase Auth with changes
  const fbUpdates: { displayName?: string; photoURL?: string | null } = {};
  if (input.fullName !== undefined) fbUpdates.displayName = input.fullName;
  if (input.avatarUrl !== undefined) fbUpdates.photoURL = input.avatarUrl;
  
  if (Object.keys(fbUpdates).length > 0) {
    await auth.updateUser(userId, fbUpdates);
  }

  logger.info('User profile updated', { userId });

  // Return complete SafeUser
  return getProfile(userId);
};

// ─── Delete Account ───────────────────────────────────────────────────────────

export const deleteAccount = async (userId: string): Promise<void> => {
  const docRef = db.collection(USERS_COLLECTION).doc(userId);
  const doc = await docRef.get();

  if (!doc.exists) {
    throw new NotFoundError('User');
  }

  // Delete from Firebase Auth + anonymise Firestore record
  await auth.deleteUser(userId);
  await docRef.update({
    isActive: false,
    deletedAt: new Date(),
    email: `deleted_${userId}@mindbridge.invalid`,
    fullName: 'Deleted User',
    avatarUrl: null,
  });

  logger.info('User account deleted', { userId });
};
