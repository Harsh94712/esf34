// ─── useAuth Hook ─────────────────────────────────────────────────────────────
import { useMutation } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { useToast } from '@/components/ui';
import {
  registerApi,
  loginApi,
  forgotPasswordApi,
  googleSignInApi,
} from '@/lib/api/auth.api';
import { ROUTES } from '@/utils/constants';

const getApiErrorMessage = (error: unknown, fallback: string): string => {
  const err = error as { message?: string; code?: string };
  // Map Firebase error codes to friendly messages
  if (err.code === 'auth/email-already-in-use') return 'An account with this email already exists';
  if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found')
    return 'Invalid email or password';
  if (err.code === 'auth/invalid-email') return 'Enter a valid email address';
  if (err.code === 'auth/too-many-requests') return 'Too many attempts. Please try again later.';
  return err.message ?? fallback;
};

export const useRegister = () => {
  const { setUser } = useAuthStore();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const { t } = useTranslation('auth');

  return useMutation({
    mutationFn: registerApi,
    onSuccess: (user) => {
      setUser(user);
      success(t('register.submitButton'), 'Welcome to MindBridge AI!');
      navigate(ROUTES.DASHBOARD, { replace: true });
    },
    onError: (err) => {
      error(getApiErrorMessage(err, t('errors.genericError')));
    },
  });
};

export const useLogin = () => {
  const { setUser } = useAuthStore();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t } = useTranslation('auth');

  return useMutation({
    mutationFn: loginApi,
    onSuccess: ({ user }) => {
      setUser(user);
      success(t('login.submitButton'), `Welcome back, ${user.fullName}!`);
      const redirect = searchParams.get('redirect') ?? ROUTES.DASHBOARD;
      navigate(redirect, { replace: true });
    },
    onError: (err) => {
      error(getApiErrorMessage(err, t('errors.invalidCredentials')));
    },
  });
};

export const useGoogleSignIn = () => {
  const { setUser } = useAuthStore();
  const { success, error } = useToast();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: googleSignInApi,
    onSuccess: ({ user }) => {
      setUser(user);
      success('Signed in', `Welcome, ${user.fullName}!`);
      navigate(ROUTES.DASHBOARD, { replace: true });
    },
    onError: (err) => {
      error(getApiErrorMessage(err, 'Google sign-in failed. Please try again.'));
    },
  });
};

export const useForgotPassword = () => {
  const { success, error } = useToast();
  const { t } = useTranslation('auth');

  return useMutation({
    mutationFn: forgotPasswordApi,
    onSuccess: () => {
      success(t('forgotPassword.successMessage'));
    },
    onError: (err) => {
      error(getApiErrorMessage(err, t('errors.genericError')));
    },
  });
};
