// ─── Register Page ────────────────────────────────────────────────────────────

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { Button, FormField, Input } from '@/components/ui';
import { useRegister, useGoogleSignIn } from '@/hooks/useAuth';
import { ROUTES } from '@/utils/constants';

interface RegisterFormValues {
  fullName: string;
  email: string;
  password: string;
  languagePreference: 'en' | 'hi';
}

// Password strength indicator
const getPasswordStrength = (
  password: string,
): { score: number; label: string; color: string } => {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return { score, label: 'Weak', color: 'bg-red-400' };
  if (score === 3) return { score, label: 'Fair', color: 'bg-amber-400' };
  if (score === 4) return { score, label: 'Good', color: 'bg-lime-500' };
  return { score, label: 'Strong', color: 'bg-emerald-500' };
};

export const RegisterPage = () => {
  const { t } = useTranslation('auth');
  const registerMutation = useRegister();
  const googleMutation = useGoogleSignIn();
  const [showPassword, setShowPassword] = useState(false);
  const [passwordValue, setPasswordValue] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      languagePreference: 'en',
    },
  });

  const onSubmit = (values: RegisterFormValues): void => {
    registerMutation.mutate(values);
  };

  const strength = getPasswordStrength(passwordValue);

  return (
    <div className="animate-fade-in">
      {/* Heading */}
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-slate-900">{t('register.title')}</h1>
        <p className="mt-2 text-sm text-slate-500">{t('register.subtitle')}</p>
      </div>

      {/* Card */}
      <div className="card">
        <form
          onSubmit={(e) => { void handleSubmit(onSubmit)(e); }}
          noValidate
          className="flex flex-col gap-5"
        >
          {/* Full Name */}
          <FormField
            id="fullName"
            label={t('register.fullNameLabel')}
            error={errors.fullName?.message}
            required
          >
            <Input
              id="fullName"
              type="text"
              autoComplete="name"
              placeholder={t('register.fullNamePlaceholder')}
              error={!!errors.fullName}
              {...register('fullName', {
                required: 'Full name is required',
                minLength: { value: 2, message: 'Must be at least 2 characters' },
                maxLength: { value: 100, message: 'Must not exceed 100 characters' },
              })}
            />
          </FormField>

          {/* Email */}
          <FormField
            id="email"
            label={t('register.emailLabel')}
            error={errors.email?.message}
            required
          >
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder={t('register.emailPlaceholder')}
              error={!!errors.email}
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email address',
                },
              })}
            />
          </FormField>

          {/* Password */}
          <FormField
            id="password"
            label={t('register.passwordLabel')}
            error={errors.password?.message}
            helperText={!errors.password ? t('register.passwordHint') : undefined}
            required
          >
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder={t('register.passwordPlaceholder')}
              error={!!errors.password}
              rightAdornment={
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              }
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'Must be at least 8 characters' },
                // Note: this is a validation regex pattern, not a hardcoded credential (CWE-798 N/A)
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
                  message: 'Must include uppercase, lowercase, and a number',
                },
                onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
                  setPasswordValue(e.target.value),
              })}
            />
          </FormField>

          {/* Password strength bar */}
          {passwordValue.length > 0 && (
            <div className="-mt-3" aria-live="polite" aria-label={`Password strength: ${strength.label}`}>
              <div className="flex gap-1 mb-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                      i <= strength.score ? strength.color : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
              <p className={`text-xs font-medium ${
                strength.score <= 2 ? 'text-red-500' :
                strength.score === 3 ? 'text-amber-500' :
                'text-emerald-600'
              }`}>
                {strength.label}
              </p>
            </div>
          )}

          {/* Language Preference */}
          <FormField
            id="languagePreference"
            label={t('register.languageLabel')}
          >
            <select
              id="languagePreference"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-primary-400 focus:ring-2 focus:ring-primary-100 outline-none transition-colors"
              {...register('languagePreference')}
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
            </select>
          </FormField>

          {/* Terms notice */}
          <p className="text-xs text-slate-400 text-center">
            {t('register.termsNotice')}
          </p>

          {/* Submit */}
          <Button
            type="submit"
            variant="primary"
            fullWidth
            isLoading={registerMutation.isPending}
            loadingText={t('register.submitting')}
          >
            {t('register.submitButton')}
          </Button>
        </form>

        {/* Divider */}
        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-white px-2 text-slate-400">or continue with</span>
          </div>
        </div>

        {/* Google Sign-In */}
        <Button
          type="button"
          variant="secondary"
          fullWidth
          isLoading={googleMutation.isPending}
          onClick={() => googleMutation.mutate()}
        >
          <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </Button>
      </div>

      {/* Login link */}
      <p className="mt-6 text-center text-sm text-slate-500">
        {t('register.hasAccount')}{' '}
        <Link
          to={ROUTES.LOGIN}
          className="font-medium text-primary-600 hover:text-primary-700 hover:underline"
        >
          {t('register.signInLink')}
        </Link>
      </p>
    </div>
  );
};
