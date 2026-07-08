// ─── Auth Service ─────────────────────────────────────────────────────────────
// Firebase Auth handles credential management. This service handles:
//   - Syncing Firebase Auth users into Firestore on first login
//   - Profile retrieval
// Token issuance/verification is fully delegated to Firebase.

import { auth, db } from '../../config/firebase';
import { createLogger } from '../../shared/logger';
import { NotFoundError } from '../../shared/errors';
import type { SafeUser } from '../../shared/types';

const logger = createLogger('auth.service');

const USERS_COLLECTION = 'users';

// ─── Sync or fetch user profile from Firestore ────────────────────────────────

const toDate = (value: any): Date => {
  if (!value) return new Date();
  if (value instanceof Date) return value;
  if (typeof value.toDate === 'function') return value.toDate(); // Handle Firestore Timestamps
  return new Date(value);
};

export const syncUser = async (uid: string): Promise<SafeUser> => {
  const docRef = db.collection(USERS_COLLECTION).doc(uid);
  const doc = await docRef.get();
  
  // Get Firebase Auth user data
  const firebaseUser = await auth.getUser(uid);
  
  // Determine provider
  const provider = firebaseUser.providerData.length > 0 
    ? firebaseUser.providerData[0]?.providerId ?? 'password'
    : 'password';

  if (doc.exists) {
    // Update last login time, email verification, and ensure all new fields are present
    // Don't overwrite displayName and avatarUrl from Firebase Auth (Firestore is source of truth)
    const existingData = doc.data() as Partial<SafeUser>;
    
    const updates: Partial<SafeUser> & { updatedAt: Date } = {
      updatedAt: new Date(),
      lastLoginAt: new Date(),
      isEmailVerified: firebaseUser.emailVerified,
      provider: existingData.provider ?? provider,
      phoneNumber: existingData.phoneNumber ?? firebaseUser.phoneNumber ?? null,
    };
    
    await docRef.update(updates);
    
    const updatedDoc = await docRef.get();
    const data = updatedDoc.data() as Partial<SafeUser>;
    
    // Return a complete SafeUser with all fields (fallback to defaults if missing)
    return {
      id: uid,
      email: data.email ?? firebaseUser.email ?? '',
      fullName: data.fullName ?? firebaseUser.displayName ?? 'User',
      avatarUrl: data.avatarUrl ?? null,
      languagePreference: data.languagePreference ?? 'en',
      timezone: data.timezone ?? 'Asia/Kolkata',
      role: data.role ?? 'user',
      provider: data.provider ?? provider,
      phoneNumber: data.phoneNumber ?? firebaseUser.phoneNumber ?? null,
      isEmailVerified: firebaseUser.emailVerified,
      lastLoginAt: new Date(),
      createdAt: toDate(data.createdAt),
      updatedAt: new Date(),
    };
  }

  // First login — fetch from Firebase Auth and create Firestore profile
  const newUser: SafeUser = {
    id: uid,
    email: firebaseUser.email ?? '',
    fullName: firebaseUser.displayName ?? 'User',
    avatarUrl: firebaseUser.photoURL ?? null,
    languagePreference: 'en',
    timezone: 'Asia/Kolkata',
    role: 'user',
    provider,
    phoneNumber: firebaseUser.phoneNumber ?? null,
    isEmailVerified: firebaseUser.emailVerified,
    lastLoginAt: new Date(),
    createdAt: new Date(),
  };

  await docRef.set(newUser);
  logger.info('New user profile created in Firestore', { uid });

  return newUser;
};

// ─── Get user profile ─────────────────────────────────────────────────────────

export const getProfile = async (uid: string): Promise<SafeUser> => {
  const doc = await db.collection(USERS_COLLECTION).doc(uid).get();

  if (!doc.exists) {
    throw new NotFoundError('User');
  }

  return doc.data() as SafeUser;
};

// ─── Update user profile ──────────────────────────────────────────────────────

export const updateProfile = async (
  uid: string,
  updates: Partial<Pick<SafeUser, 'fullName' | 'avatarUrl' | 'languagePreference' | 'timezone'>>,
): Promise<SafeUser> => {
  const docRef = db.collection(USERS_COLLECTION).doc(uid);
  await docRef.update({ ...updates, updatedAt: new Date() });

  const updated = await docRef.get();
  return updated.data() as SafeUser;
};
