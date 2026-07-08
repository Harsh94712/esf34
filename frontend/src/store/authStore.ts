// ─── Auth Store ───────────────────────────────────────────────────────────────
// Session state driven by Firebase onAuthStateChanged.
// ID token is fetched fresh from Firebase on each request via axios interceptor.

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { onAuthStateChanged } from 'firebase/auth';
import { firebaseAuth } from '@/lib/firebase';
import { logoutApi, syncUserApi } from '@/lib/api/auth.api';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isInitialised: boolean;
  initError: string | null;

  setUser: (user: User) => void;
  logout: () => Promise<void>;
  initialise: () => () => void; // returns unsubscribe fn
}

export const useAuthStore = create<AuthState>()(
  devtools(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isInitialised: false,
      initError: null,

      setUser: (user) => set({ user, isAuthenticated: true }, false, 'setUser'),

      logout: async () => {
        try {
          await logoutApi();
        } catch (e) {
          console.error('Logout failed:', e);
        }
        set({ user: null, isAuthenticated: false }, false, 'logout');
      },

      // Subscribe to Firebase auth state — call once on app mount
      initialise: () => {
        if (!firebaseAuth) {
          console.warn('Firebase auth not initialized - marking as initialized without auth');
          set({ isInitialised: true, initError: 'Firebase not configured' }, false, 'initialise/no-firebase');
          return () => {};
        }

        const unsubscribe = onAuthStateChanged(firebaseAuth, (firebaseUser) => {
          if (!firebaseUser) {
            set(
              { user: null, isAuthenticated: false, isInitialised: true },
              false,
              'initialise/unauthenticated',
            );
          } else {
            // Firebase has a valid session (page refresh or tab restore).
            // Re-sync the Firestore profile so the store is fully hydrated.
            syncUserApi()
              .then((user) => {
                set(
                  { user, isAuthenticated: true, isInitialised: true },
                  false,
                  'initialise/authenticated',
                );
              })
              .catch(() => {
                // Backend unreachable — still mark authenticated so the UI
                // doesn't redirect to login; profile will load on next request.
                set(
                  { isAuthenticated: true, isInitialised: true },
                  false,
                  'initialise/authenticated-no-profile',
                );
              });
          }
        });

        return unsubscribe;
      },
    }),
    { name: 'MindBridge:Auth' },
  ),
);

// Plain function exports for non-React contexts (axios interceptor)
export const getAuthStore = () => useAuthStore.getState();
