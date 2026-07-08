// ─── Auth API ─────────────────────────────────────────────────────────────────
// Uses Firebase Auth SDK for sign-in/sign-up/sign-out.
// After sign-in, syncs the user profile with the backend.

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  type UserCredential,
} from 'firebase/auth';
import { firebaseAuth } from '../firebase';
import { apiClient } from '../axios';
import type { ApiSuccessResponse, User } from '@/types';

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  languagePreference?: 'en' | 'hi';
}

export interface LoginPayload {
  email: string;
  password: string;
}

// ─── Register ─────────────────────────────────────────────────────────────────

export const registerApi = async (payload: RegisterPayload): Promise<User> => {
  if (!firebaseAuth) {
    throw new Error('Firebase auth not initialized');
  }
  const { fullName, email, password } = payload;

  const credential: UserCredential = await createUserWithEmailAndPassword(
    firebaseAuth,
    email,
    password,
  );

  // Set display name in Firebase Auth
  await updateProfile(credential.user, { displayName: fullName });

  // Sync profile to Firestore via backend
  const idToken = await credential.user.getIdToken();
  const { data } = await apiClient.post<ApiSuccessResponse<{ user: User }>>(
    '/auth/sync',
    {},
    { headers: { Authorization: `Bearer ${idToken}` } },
  );

  return data.data.user;
};

// ─── Login ────────────────────────────────────────────────────────────────────

export const loginApi = async (payload: LoginPayload): Promise<{ user: User; idToken: string }> => {
  if (!firebaseAuth) {
    throw new Error('Firebase auth not initialized');
  }
  const { email, password } = payload;

  const credential = await signInWithEmailAndPassword(firebaseAuth, email, password);
  const idToken = await credential.user.getIdToken();

  // Sync / fetch Firestore profile
  const { data } = await apiClient.post<ApiSuccessResponse<{ user: User }>>(
    '/auth/sync',
    {},
    { headers: { Authorization: `Bearer ${idToken}` } },
  );

  return { user: data.data.user, idToken };
};

// ─── Logout ───────────────────────────────────────────────────────────────────

export const logoutApi = async (): Promise<void> => {
  if (!firebaseAuth) return;
  await signOut(firebaseAuth);
};

// ─── Forgot Password ──────────────────────────────────────────────────────────

export const forgotPasswordApi = async (payload: { email: string }): Promise<void> => {
  if (!firebaseAuth) {
    throw new Error('Firebase auth not initialized');
  }
  await sendPasswordResetEmail(firebaseAuth, payload.email);
};

// ─── Google Sign-In ───────────────────────────────────────────────────────────

export const googleSignInApi = async (): Promise<{ user: User; idToken: string }> => {
  if (!firebaseAuth) {
    throw new Error('Firebase auth not initialized');
  }
  const provider = new GoogleAuthProvider();
  const credential = await signInWithPopup(firebaseAuth, provider);
  const idToken = await credential.user.getIdToken();

  const { data } = await apiClient.post<ApiSuccessResponse<{ user: User }>>(
    '/auth/sync',
    {},
    { headers: { Authorization: `Bearer ${idToken}` } },
  );

  return { user: data.data.user, idToken };
};

// ─── Sync current user profile (used on session restore) ─────────────────────
// Called by authStore when Firebase restores a session on page refresh.
// The axios interceptor automatically attaches the ID token.

export const syncUserApi = async (): Promise<User> => {
  const { data } = await apiClient.post<ApiSuccessResponse<{ user: User }>>('/auth/sync', {});
  return data.data.user;
};

// ─── Get current ID token (for axios interceptor) ─────────────────────────────

export const getCurrentIdToken = async (): Promise<string | null> => {
  if (!firebaseAuth) return null;
  const user = firebaseAuth.currentUser;
  if (!user) return null;
  return user.getIdToken();
};
