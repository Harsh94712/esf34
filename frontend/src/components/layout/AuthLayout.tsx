// ─── Auth Layout ──────────────────────────────────────────────────────────────
// Wrapper for all unauthenticated pages (login, register, forgot/reset password).
// Centred card on a gradient background. Includes language toggle.

import { Outlet } from 'react-router-dom';
import { useLanguage } from '@/hooks/useLanguage';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';

export const AuthLayout = () => {
  const { language, toggleLanguage } = useLanguage();
  const { t } = useTranslation('common');

  return (
    <div className={cn(
      'min-h-screen flex flex-col',
      'bg-gradient-to-br from-primary-50 via-white to-accent-50',
    )}>
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 py-4">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-accent-500">
            <span className="text-sm font-bold text-white" aria-hidden="true">M</span>
          </div>
          <span className="font-semibold text-slate-900 text-sm">
            {t('app.name')}
          </span>
        </div>

        {/* Language toggle */}
        <button
          onClick={toggleLanguage}
          className={cn(
            'flex h-8 items-center gap-1.5 rounded-lg border border-slate-200',
            'bg-white px-3 text-xs font-medium text-slate-600',
            'hover:bg-slate-50 transition-colors shadow-sm',
          )}
          aria-label={t('language.switchTo', {
            lang: language === 'en' ? t('language.hi') : t('language.en'),
          })}
        >
          <svg className="h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
          </svg>
          {language === 'en' ? 'हिंदी' : 'English'}
        </button>
      </header>

      {/* Page content */}
      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-4 py-12"
      >
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} MindBridge AI. Built with care for your wellness.
      </footer>
    </div>
  );
};
