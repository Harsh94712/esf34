// ─── Global Frontend Types ────────────────────────────────────────────────────
// Shared TypeScript interfaces and types used across the frontend.
// These mirror the shapes returned by the backend API.

// ─── User ─────────────────────────────────────────────────────────────────────

export type Language = 'en' | 'hi';
export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  languagePreference: Language;
  timezone: string;
  role: UserRole;
  provider: string;
  phoneNumber: string | null;
  isEmailVerified: boolean;
  lastLoginAt: string;
  createdAt: string; // ISO date string from API
  updatedAt?: string;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface AuthResponse {
  user: User;
  accessToken: string;
}

// ─── API Response Envelope ────────────────────────────────────────────────────

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
  pagination?: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  code: string;
  details?: Array<{ field: string; message: string }>;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// ─── Mood ─────────────────────────────────────────────────────────────────────

export type MoodScore = 1 | 2 | 3 | 4 | 5;

export interface MoodEntry {
  id: string;
  userId: string;
  moodScore: MoodScore;
  note: string | null;
  entryDate: string; // ISO date string
  createdAt: string;
  updatedAt: string;
}

// ─── Chat ─────────────────────────────────────────────────────────────────────

export type MessageRole = 'user' | 'assistant';
export type ChatLanguage = 'en' | 'hi' | 'mixed';

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  language: ChatLanguage;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: MessageRole;
  content: string;
  detectedLanguage: Language;
  isCrisisFlagged: boolean;
  createdAt: string;
}

// ─── Recommendations ──────────────────────────────────────────────────────────

export type RecommendationCategory = 'breathing' | 'journaling' | 'meditation' | 'article';
export type RecommendationSource = 'ai' | 'rule_based';

export interface Recommendation {
  id: string;
  userId: string;
  category: RecommendationCategory;
  contentEn: string;
  contentHi: string;
  source: RecommendationSource;
  isRead: boolean;
  createdAt: string;
}

// ─── Mood Log ─────────────────────────────────────────────────────────────────

export type MoodType = 'happy' | 'calm' | 'neutral' | 'sad' | 'stressed' | 'anxious' | 'angry';

export interface MoodLog {
  id: string;
  userId: string;
  mood: MoodType;
  moodScore: number; // 1–5 mapped from mood
  note: string;
  date: string;      // YYYY-MM-DD local date
  timestamp: string; // ISO
}

// ─── Journal Entry ────────────────────────────────────────────────────────────

export interface JournalEntry {
  id: string;
  userId: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

// ─── UI Helpers ───────────────────────────────────────────────────────────────

export interface SelectOption<T = string> {
  value: T;
  label: string;
}

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';
