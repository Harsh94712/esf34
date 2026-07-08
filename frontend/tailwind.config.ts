import type { Config } from 'tailwindcss';

const config: Config = {
  // Tailwind only generates CSS for classes found in these files
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],

  // Enable class-based dark mode — toggled by adding `dark` to <html>
  darkMode: 'class',

  theme: {
    extend: {
      // ─── Brand Colors ───────────────────────────────────────────────────────
      colors: {
        primary: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4b',
        },
        accent: {
          50:  '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        mood: {
          1: '#ef4444',
          2: '#f97316',
          3: '#eab308',
          4: '#84cc16',
          5: '#22c55e',
        },
      },

      // ─── Typography ─────────────────────────────────────────────────────────
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'sans-serif',
        ],
        devanagari: [
          'Noto Sans Devanagari',
          'Mangal',
          'ui-sans-serif',
          'sans-serif',
        ],
      },

      // ─── Animation ──────────────────────────────────────────────────────────
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'slide-in-left': {
          '0%': { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-in':        'fade-in 0.3s ease-out',
        'slide-in-right': 'slide-in-right 0.3s ease-out',
        'slide-in-left':  'slide-in-left 0.3s ease-out',
        'pulse-soft':     'pulse-soft 2s ease-in-out infinite',
        'scale-in':       'scale-in 0.2s ease-out',
      },

      // ─── Border Radius ──────────────────────────────────────────────────────
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },

      // ─── Box Shadow ─────────────────────────────────────────────────────────
      boxShadow: {
        'soft':      '0 2px 15px -3px rgba(0,0,0,0.07), 0 10px 20px -2px rgba(0,0,0,0.04)',
        'card':      '0 1px 3px 0 rgba(0,0,0,0.1), 0 1px 2px -1px rgba(0,0,0,0.1)',
        'glass':     '0 8px 32px 0 rgba(31,38,135,0.15)',
        'glass-dark':'0 8px 32px 0 rgba(0,0,0,0.4)',
        'glow':      '0 0 20px rgba(99,102,241,0.35)',
        'glow-accent':'0 0 20px rgba(139,92,246,0.35)',
      },

      // ─── Backdrop blur ──────────────────────────────────────────────────────
      backdropBlur: {
        xs: '2px',
      },

      // ─── Screens ────────────────────────────────────────────────────────────
      screens: {
        'xs': '480px',
      },
    },
  },

  plugins: [],
};

export default config;
