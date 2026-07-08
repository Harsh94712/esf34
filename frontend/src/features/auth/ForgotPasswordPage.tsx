// ─── Forgot Password Page ─────────────────────────────────────────────────────

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { Button, FormField, Input } from '@/components/ui';
import { useForgotPassword } from '@/hooks/useAuth';
import { ROUTES } from '@/utils/constants';

interface ForgotPasswordFormValues {
  email: string;
}

export const ForgotPasswordPage = () => {
  const { t } = useTranslation('auth');
  const forgotMutation = useForgotPassword();
  const [submitted, setSubmitted] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<ForgotPasswordFormValues>({
    defaultValues: { email: '' },
  });

  const onSubmit = (values: ForgotPasswordFormValues): void => {
    forgotMutation.mutate(values, {
      onSuccess: () => setSubmitted(true),
    });
  };

  if (submitted) {
    return (
      <div className="animate-fade-in">
        <div className="card text-center">
          <div className="mb-4 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
              <svg className="h-8 w-8 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          <h2 className="mb-2 text-lg font-semibold text-slate-900">Check your inbox</h2>
          <p className="mb-1 text-sm text-slate-600">
            A password reset link has been sent to your email. Click the link to reset your password.
          </p>
          <p className="mb-6 text-xs text-slate-400">Check your spam folder if you don't see it.</p>
          <Link to={ROUTES.LOGIN} className="text-sm text-slate-500 hover:text-slate-700 hover:underline">
            ← Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8 text-center">
        <div className="mb-4 flex justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-100">
            <svg className="h-7 w-7 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{t('forgotPassword.title')}</h1>
        <p className="mt-2 text-sm text-slate-500">{t('forgotPassword.subtitle')}</p>
      </div>

      <div className="card">
        <form onSubmit={(e) => { void handleSubmit(onSubmit)(e); }} noValidate className="flex flex-col gap-5">
          <FormField id="email" label={t('forgotPassword.emailLabel')} error={errors.email?.message} required>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder={t('forgotPassword.emailPlaceholder')}
              error={!!errors.email}
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
              })}
            />
          </FormField>

          <Button type="submit" variant="primary" fullWidth isLoading={forgotMutation.isPending} loadingText={t('forgotPassword.submitting')}>
            {t('forgotPassword.submitButton')}
          </Button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm">
        <Link to={ROUTES.LOGIN} className="text-slate-500 hover:text-slate-700 hover:underline">
          ← {t('forgotPassword.backToLogin')}
        </Link>
      </p>
    </div>
  );
};
