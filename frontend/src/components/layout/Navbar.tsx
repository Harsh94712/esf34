// ─── Navbar Component ─────────────────────────────────────────────────────────
// Top bar shown on all authenticated pages.
// Desktop: page title + search bar + notification icon + theme toggle + user menu + date
// Mobile: hamburger + brand + notification + theme toggle

import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';
import { Avatar } from '@/components/ui/Avatar';
import { useAuthStore } from '@/store/authStore';
import { useLanguage } from '@/hooks/useLanguage';
import { useThemeStore } from '@/store/themeStore';
import { ROUTES } from '@/utils/constants';

interface NavbarProps {
  title?: string;
  onMenuClick?: () => void;
}

// ─── Formatted date ───────────────────────────────────────────────────────────
const useFormattedDate = (language: string) => {
  const [date, setDate] = useState('');
  useEffect(() => {
    const fmt = () => {
      const now = new Date();
      setDate(
        now.toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
      );
    };
    fmt();
    // Refresh at midnight
    const ms = 86_400_000 - (Date.now() % 86_400_000);
    const tid = setTimeout(fmt, ms);
    return () => clearTimeout(tid);
  }, [language]);
  return date;
};

// ─── Icons ────────────────────────────────────────────────────────────────────

const SunIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
  </svg>
);

const MoonIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
  </svg>
);

const BellIcon = ({ hasUnread }: { hasUnread?: boolean }) => (
  <div className="relative">
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
    {hasUnread && (
      <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900" />
    )}
  </div>
);

const SearchIcon = () => (
  <svg className="h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const GlobeIcon = () => (
  <svg className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
  </svg>
);

const ChevronDownIcon = () => (
  <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

const ProfileMenuIcon = () => (
  <svg className="h-4 w-4 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const LogoutMenuIcon = () => (
  <svg className="h-4 w-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
  </svg>
);

// ─── Navbar ───────────────────────────────────────────────────────────────────

export const Navbar = ({ title, onMenuClick }: NavbarProps) => {
  const { t } = useTranslation('common');
  const { language, toggleLanguage } = useLanguage();
  const { isDark, toggleTheme } = useThemeStore();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);
  const date = useFormattedDate(language);

  // Close user menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent): void => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async (): Promise<void> => {
    setUserMenuOpen(false);
    await logout();
    navigate(ROUTES.LOGIN);
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-20 flex h-16 items-center',
        'bg-white/80 dark:bg-slate-900/80 backdrop-blur-md',
        'border-b border-slate-100 dark:border-slate-800',
        'px-4 sm:px-6 gap-3',
      )}
    >
      {/* ── Left: hamburger (mobile) + page title ── */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          className={cn(
            'lg:hidden flex h-9 w-9 items-center justify-center rounded-xl',
            'text-slate-500 dark:text-slate-400',
            'hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors',
          )}
          aria-label="Open menu"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {title && (
          <h1 className="hidden sm:block text-base font-semibold text-slate-900 dark:text-white truncate">
            {title}
          </h1>
        )}
      </div>

      {/* ── Centre: search bar (desktop) ── */}
      <div className="hidden md:flex flex-1 max-w-sm">
        <label className={cn(
          'flex items-center gap-2 w-full rounded-xl border',
          'border-slate-200 dark:border-slate-700',
          'bg-slate-50 dark:bg-slate-800',
          'px-3 py-2 text-sm',
          'focus-within:border-primary-400 focus-within:ring-2 focus-within:ring-primary-100 dark:focus-within:ring-primary-900/40',
          'transition-all duration-150',
        )}>
          <SearchIcon />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('actions.search') ?? 'Search…'}
            className={cn(
              'flex-1 bg-transparent outline-none text-sm',
              'text-slate-700 dark:text-slate-200',
              'placeholder:text-slate-400 dark:placeholder:text-slate-500',
            )}
            aria-label={t('actions.search') ?? 'Search'}
          />
        </label>
      </div>

      {/* ── Right: date + controls ── */}
      <div className="ml-auto flex items-center gap-1.5">
        {/* Current date — desktop only */}
        {date && (
          <span className="hidden lg:block text-xs text-slate-400 dark:text-slate-500 mr-2 whitespace-nowrap">
            {date}
          </span>
        )}

        {/* Language toggle */}
        <button
          onClick={toggleLanguage}
          className={cn(
            'flex h-9 items-center gap-1.5 rounded-xl border',
            'border-slate-200 dark:border-slate-700',
            'px-2.5 text-xs font-medium',
            'text-slate-600 dark:text-slate-300',
            'hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors',
          )}
          aria-label={t('language.switchTo', {
            lang: language === 'en' ? t('language.hi') : t('language.en'),
          })}
        >
          <GlobeIcon />
          <span className="hidden xs:inline">{language === 'en' ? 'हिंदी' : 'English'}</span>
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-xl',
            'text-slate-500 dark:text-slate-400',
            'hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors',
            'border border-slate-200 dark:border-slate-700',
          )}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
        </button>

        {/* Notification bell */}
        <button
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-xl',
            'text-slate-500 dark:text-slate-400',
            'hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors',
            'border border-slate-200 dark:border-slate-700',
          )}
          aria-label="Notifications"
        >
          <BellIcon hasUnread />
        </button>

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setUserMenuOpen((o) => !o)}
            aria-expanded={userMenuOpen}
            aria-haspopup="true"
            aria-label="User menu"
            className={cn(
              'flex items-center gap-2 rounded-xl p-1.5 pr-2',
              'hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors',
              'border border-transparent hover:border-slate-200 dark:hover:border-slate-700',
            )}
          >
            <Avatar
              src={user?.avatarUrl}
              name={user?.fullName ?? 'User'}
              size="sm"
            />
            <div className="hidden sm:block text-left min-w-0 max-w-[120px]">
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate leading-tight">
                {user?.fullName ?? 'User'}
              </p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate leading-tight">
                {user?.email ?? ''}
              </p>
            </div>
            <ChevronDownIcon />
          </button>

          {/* Dropdown */}
          {userMenuOpen && (
            <div
              role="menu"
              className={cn(
                'absolute right-0 mt-2 w-56 rounded-2xl',
                'bg-white dark:bg-slate-800',
                'border border-slate-100 dark:border-slate-700',
                'shadow-soft py-1.5',
                'animate-fade-in',
              )}
            >
              {/* User info */}
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-3">
                  <Avatar
                    src={user?.avatarUrl}
                    name={user?.fullName ?? 'User'}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {user?.fullName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {user?.email}
                    </p>
                  </div>
                </div>
              </div>

              <button
                role="menuitem"
                onClick={() => { setUserMenuOpen(false); navigate(ROUTES.PROFILE); }}
                className={cn(
                  'flex w-full items-center gap-2.5 px-4 py-2.5 text-sm',
                  'text-slate-700 dark:text-slate-200',
                  'hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors',
                )}
              >
                <ProfileMenuIcon />
                {t('nav.profile')}
              </button>

              <button
                role="menuitem"
                onClick={() => { setUserMenuOpen(false); navigate(ROUTES.SETTINGS); }}
                className={cn(
                  'flex w-full items-center gap-2.5 px-4 py-2.5 text-sm',
                  'text-slate-700 dark:text-slate-200',
                  'hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors',
                )}
              >
                <svg className="h-4 w-4 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {t('nav.settings')}
              </button>

              <div className="my-1 border-t border-slate-100 dark:border-slate-700" />

              <button
                role="menuitem"
                onClick={() => { void handleLogout(); }}
                className={cn(
                  'flex w-full items-center gap-2.5 px-4 py-2.5 text-sm',
                  'text-red-600 dark:text-red-400',
                  'hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors',
                )}
              >
                <LogoutMenuIcon />
                {t('nav.logout')}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
