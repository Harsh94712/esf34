// ─── Application Constants ────────────────────────────────────────────────────

export const APP_NAME = 'MindBridge AI';
export const APP_TAGLINE = 'Your bilingual mental wellness companion';

// API base URL — reads from Vite env, falls back to localhost for safety
export const API_BASE_URL =
  (import.meta.env['VITE_API_URL'] as string | undefined) ?? 'http://localhost:3001/api/v1';

// Query keys — centralised to avoid typo-driven cache misses
export const QUERY_KEYS = {
  user: ['user'] as const,
  mood: {
    all: ['mood'] as const,
    entries: (range?: string) => ['mood', 'entries', range] as const,
    streak: ['mood', 'streak'] as const,
  },
  chat: {
    sessions: ['chat', 'sessions'] as const,
    session: (id: string) => ['chat', 'session', id] as const,
    messages: (sessionId: string) => ['chat', 'messages', sessionId] as const,
  },
  recommendations: ['recommendations'] as const,
  analytics: {
    dashboard: ['analytics', 'dashboard'] as const,
    moodTrend: (days: number) => ['analytics', 'mood-trend', days] as const,
    activity: ['analytics', 'activity'] as const,
  },
} as const;

// Mood labels and emoji — used across MoodTracker and Dashboard
export const MOOD_CONFIG = {
  1: { label: 'Very Bad',  labelHi: 'बहुत बुरा',   emoji: '😞', color: 'mood-1' },
  2: { label: 'Bad',       labelHi: 'बुरा',          emoji: '😔', color: 'mood-2' },
  3: { label: 'Neutral',   labelHi: 'ठीक है',        emoji: '😐', color: 'mood-3' },
  4: { label: 'Good',      labelHi: 'अच्छा',         emoji: '🙂', color: 'mood-4' },
  5: { label: 'Very Good', labelHi: 'बहुत अच्छा',    emoji: '😊', color: 'mood-5' },
} as const;

// Extended mood options for Phase 6 mood tracker
export const MOOD_OPTIONS = [
  { key: 'happy',    emoji: '😊', label: 'Happy',    labelHi: 'खुश',      score: 5, color: '#22c55e' },
  { key: 'calm',     emoji: '😌', label: 'Calm',     labelHi: 'शांत',      score: 4, color: '#06b6d4' },
  { key: 'neutral',  emoji: '😐', label: 'Neutral',  labelHi: 'ठीक है',   score: 3, color: '#94a3b8' },
  { key: 'sad',      emoji: '😔', label: 'Sad',      labelHi: 'उदास',      score: 2, color: '#60a5fa' },
  { key: 'stressed', emoji: '😣', label: 'Stressed', labelHi: 'तनावग्रस्त', score: 2, color: '#f97316' },
  { key: 'anxious',  emoji: '😨', label: 'Anxious',  labelHi: 'चिंतित',    score: 2, color: '#a78bfa' },
  { key: 'angry',    emoji: '😡', label: 'Angry',    labelHi: 'गुस्सा',      score: 1, color: '#ef4444' },
] as const;

export type MoodKey = typeof MOOD_OPTIONS[number]['key'];

// Recommendation category display config
export const RECOMMENDATION_CATEGORY_CONFIG = {
  breathing:  { label: 'Breathing',  labelHi: 'श्वास व्यायाम', icon: '🫁' },
  journaling: { label: 'Journaling', labelHi: 'जर्नलिंग',       icon: '📓' },
  meditation: { label: 'Meditation', labelHi: 'ध्यान',           icon: '🧘' },
  article:    { label: 'Article',    labelHi: 'लेख',             icon: '📖' },
} as const;

// Local storage keys
export const STORAGE_KEYS = {
  LANGUAGE: 'mindbridge_language',
  THEME: 'mindbridge_theme',
} as const;

// Navigation routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  DASHBOARD: '/dashboard',
  CHAT: '/chat',
  CHAT_SESSION: '/chat/:sessionId',
  MOOD: '/mood',
  RECOMMENDATIONS: '/recommendations',
  PROFILE: '/profile',
  ANALYTICS: '/analytics',
  WELLNESS: '/wellness',
  JOURNAL: '/journal',
  SETTINGS: '/settings',
  HELP: '/help',
} as const;
