// ─── App Root ─────────────────────────────────────────────────────────────────
// Responsibilities:
//   1. Run auth initialisation once on mount (silent token refresh)
//   2. Block render until auth state is known (prevents route guard flicker)
//   3. Mount global providers: QueryClient, RouterProvider, Toaster

import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { router } from './router';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { Toaster } from '@/components/ui';
import { PageSpinner } from '@/components/ui/Spinner';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

// ─── TanStack Query client ────────────────────────────────────────────────────
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Don't retry on 401/403 — those are auth errors, not transient failures
      retry: (failureCount, error) => {
        const status = (error as { response?: { status?: number } }).response?.status;
        if (status === 401 || status === 403 || status === 404) return false;
        return failureCount < 2;
      },
      staleTime: 1000 * 60 * 2,       // 2 minutes
      refetchOnWindowFocus: false,     // avoid surprise refetches on tab switch
    },
    mutations: {
      retry: false,
    },
  },
});

// ─── App Initialiser ──────────────────────────────────────────────────────────
// Separate component so the hook can call useAuthStore cleanly
const AppInitialiser = () => {
  const { initialise, isInitialised } = useAuthStore();
  const { initTheme } = useThemeStore();

  useEffect(() => {
    // Restore theme before first render to avoid flash
    initTheme();
    const unsubscribe = initialise();
    return () => unsubscribe();
  }, [initialise, initTheme]);

  // Show a full-screen spinner while we determine auth state.
  // This is brief (one refresh token API call) and prevents the login page
  // flashing for an authenticated user on first load.
  if (!isInitialised) {
    return <PageSpinner />;
  }

  return <RouterProvider router={router} />;
};

// ─── App ──────────────────────────────────────────────────────────────────────

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <AppInitialiser />
      <Toaster />
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
