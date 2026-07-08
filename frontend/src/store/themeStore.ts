// ─── Theme Store ──────────────────────────────────────────────────────────────
// Manages dark/light mode. Persists choice to localStorage and syncs the
// `dark` class on <html> so Tailwind's `dark:` variants activate globally.

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { STORAGE_KEYS } from '@/utils/constants';

export type Theme = 'light' | 'dark';

interface ThemeState {
  theme: Theme;
  isDark: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  initTheme: () => void;
}

/** Apply / remove the `dark` class on <html> */
const applyTheme = (theme: Theme): void => {
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
};

export const useThemeStore = create<ThemeState>()(
  devtools(
    (set, get) => ({
      theme: 'light',
      isDark: false,

      setTheme: (theme) => {
        applyTheme(theme);
        localStorage.setItem(STORAGE_KEYS.THEME, theme);
        set({ theme, isDark: theme === 'dark' }, false, 'setTheme');
      },

      toggleTheme: () => {
        const next: Theme = get().theme === 'light' ? 'dark' : 'light';
        get().setTheme(next);
      },

      // Call once on app mount to restore persisted preference
      initTheme: () => {
        const stored = localStorage.getItem(STORAGE_KEYS.THEME) as Theme | null;
        // If nothing stored, check OS preference
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const resolved: Theme = stored ?? (prefersDark ? 'dark' : 'light');
        applyTheme(resolved);
        set({ theme: resolved, isDark: resolved === 'dark' }, false, 'initTheme');
      },
    }),
    { name: 'MindBridge:Theme' },
  ),
);
