// ─── Reset Password Page ──────────────────────────────────────────────────────
// Firebase handles password reset via email link.
// This page informs the user to check their email.

import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@/utils/constants';

export const ResetPasswordPage = () => {
  const { t } = useTranslation('auth');

  return (
    <div className="animate-fade-in text-center">
      <div className="mb-8">
        <div className="mb-4 flex justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-100">
            <svg className="h-7 w-7 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{t('resetPassword.title')}</h1>
        <p className="mt-2 text-sm text-slate-500">
          A password reset link has been sent to your email. Please check your inbox and follow the link to reset your password.
        </p>
      </div>

      <p className="mt-6 text-center text-sm">
        <Link to={ROUTES.LOGIN} className="text-slate-500 hover:text-slate-700 hover:underline">
          ← {t('resetPassword.backToLogin')}
        </Link>
      </p>
    </div>
  );
};
