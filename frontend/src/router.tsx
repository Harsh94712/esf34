// ─── Application Router ───────────────────────────────────────────────────────
// Route structure:
//
//   /                     → LandingPage       (public)
//   /login                → LoginPage         (public only — redirect to /dashboard if authed)
//   /register             → RegisterPage      (public only)
//   /forgot-password      → ForgotPasswordPage (public only)
//   /reset-password       → ResetPasswordPage  (public only)
//   /dashboard            → DashboardPage     (protected)
//   /chat                 → ChatPage          (protected)
//   /chat/:sessionId      → ChatPage          (protected)
//   /mood                 → MoodPage          (protected)
//   /recommendations      → RecommendationsPage (protected)
//   /profile              → ProfilePage       (protected)
//   *                     → NotFoundPage      (public)
//
// Guards:
//   PrivateRoute  — redirects unauthenticated users to /login?redirect=<current>
//   PublicOnlyRoute — redirects authenticated users to /dashboard

import { lazy, Suspense } from 'react';
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  useLocation,
} from 'react-router-dom';
import { PageSpinner } from '@/components/ui';
import { AppLayout } from '@/components/layout/AppLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { useAuthStore } from '@/store/authStore';
import { ROUTES } from '@/utils/constants';

// ─── Lazy-loaded pages ────────────────────────────────────────────────────────
// Code-split at the route level — each page only loads when navigated to.

const LandingPage           = lazy(() => import('@/features/landing/LandingPage').then(m => ({ default: m.LandingPage })));
const LoginPage             = lazy(() => import('@/features/auth/LoginPage').then(m => ({ default: m.LoginPage })));
const RegisterPage          = lazy(() => import('@/features/auth/RegisterPage').then(m => ({ default: m.RegisterPage })));
const ForgotPasswordPage    = lazy(() => import('@/features/auth/ForgotPasswordPage').then(m => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage     = lazy(() => import('@/features/auth/ResetPasswordPage').then(m => ({ default: m.ResetPasswordPage })));
const DashboardPage         = lazy(() => import('@/features/dashboard/DashboardPage').then(m => ({ default: m.DashboardPage })));
const ChatPage              = lazy(() => import('@/features/chat/ChatPage').then(m => ({ default: m.ChatPage })));
const MoodPage              = lazy(() => import('@/features/mood/MoodPage').then(m => ({ default: m.MoodPage })));
const RecommendationsPage   = lazy(() => import('@/features/recommendations/RecommendationsPage').then(m => ({ default: m.RecommendationsPage })));
const ProfilePage           = lazy(() => import('@/features/profile/ProfilePage').then(m => ({ default: m.ProfilePage })));
const AnalyticsPage         = lazy(() => import('@/features/analytics/AnalyticsPage').then(m => ({ default: m.AnalyticsPage })));
const WellnessPage          = lazy(() => import('@/features/wellness/WellnessPage').then(m => ({ default: m.WellnessPage })));
const SettingsPage          = lazy(() => import('@/features/settings/SettingsPage').then(m => ({ default: m.SettingsPage })));
const HelpPage              = lazy(() => import('@/features/help/HelpPage').then(m => ({ default: m.HelpPage })));
const NotFoundPage          = lazy(() => import('@/features/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

// ─── Suspense wrapper ─────────────────────────────────────────────────────────

const SuspenseOutlet = () => (
  <Suspense fallback={<PageSpinner />}>
    <Outlet />
  </Suspense>
);

// ─── Route Guards ─────────────────────────────────────────────────────────────

/**
 * Requires authentication. Redirects to /login with ?redirect=<current path>
 * if the user is not authenticated.
 */
const PrivateRoute = () => {
  const { isAuthenticated, isInitialised } = useAuthStore();
  const location = useLocation();

  // Still loading auth state — show nothing (App.tsx handles the global spinner)
  if (!isInitialised) return null;

  if (!isAuthenticated) {
    return (
      <Navigate
        to={`${ROUTES.LOGIN}?redirect=${encodeURIComponent(location.pathname)}`}
        replace
      />
    );
  }

  return <Outlet />;
};

/**
 * Blocks authenticated users from visiting auth pages (login, register, etc.)
 * Redirects them to /dashboard instead.
 */
const PublicOnlyRoute = () => {
  const { isAuthenticated, isInitialised } = useAuthStore();

  if (!isInitialised) return null;

  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return <Outlet />;
};

// ─── Router definition ────────────────────────────────────────────────────────

export const router = createBrowserRouter([
  {
    // Public landing page — no layout wrapper
    path: ROUTES.HOME,
    element: (
      <Suspense fallback={<PageSpinner />}>
        <LandingPage />
      </Suspense>
    ),
  },

  {
    // Auth layout wraps all public-only auth pages
    element: (
      <PublicOnlyRoute />
    ),
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            element: <SuspenseOutlet />,
            children: [
              { path: ROUTES.LOGIN,            element: <LoginPage /> },
              { path: ROUTES.REGISTER,         element: <RegisterPage /> },
              { path: ROUTES.FORGOT_PASSWORD,  element: <ForgotPasswordPage /> },
              { path: ROUTES.RESET_PASSWORD,   element: <ResetPasswordPage /> },
            ],
          },
        ],
      },
    ],
  },

  {
    // App shell wraps all protected pages
    element: <PrivateRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            element: <SuspenseOutlet />,
            children: [
              // Default redirect: /dashboard
              { index: true, path: ROUTES.DASHBOARD,         element: <DashboardPage /> },
              { path: ROUTES.CHAT,                           element: <ChatPage /> },
              { path: ROUTES.CHAT_SESSION,                   element: <ChatPage /> },
              { path: ROUTES.MOOD,                           element: <MoodPage /> },
              { path: ROUTES.RECOMMENDATIONS,                element: <RecommendationsPage /> },
              { path: ROUTES.PROFILE,                        element: <ProfilePage /> },
              { path: ROUTES.ANALYTICS,                      element: <AnalyticsPage /> },
              { path: ROUTES.WELLNESS,                       element: <WellnessPage /> },
              { path: ROUTES.SETTINGS,                       element: <SettingsPage /> },
              { path: ROUTES.HELP,                           element: <HelpPage /> },
            ],
          },
        ],
      },
    ],
  },

  // 404 — catch-all
  {
    path: '*',
    element: (
      <Suspense fallback={<PageSpinner />}>
        <NotFoundPage />
      </Suspense>
    ),
  },
]);
