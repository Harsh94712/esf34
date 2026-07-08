// ─── Formatting Utilities ─────────────────────────────────────────────────────

import type { Language } from '../types';

/**
 * Formats an ISO date string into a localised short date.
 * e.g. "2024-06-15" → "Jun 15, 2024" (en) / "15 जून 2024" (hi)
 */
export const formatDate = (isoDate: string, language: Language = 'en'): string => {
  const locale = language === 'hi' ? 'hi-IN' : 'en-IN';
  return new Date(isoDate).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Formats an ISO date string into a relative time string.
 * e.g. "2 hours ago", "3 days ago"
 */
export const formatRelativeTime = (isoDate: string, language: Language = 'en'): string => {
  const locale = language === 'hi' ? 'hi-IN' : 'en-IN';
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  const diffMs = new Date(isoDate).getTime() - Date.now();
  const diffSecs = Math.round(diffMs / 1000);
  const diffMins = Math.round(diffSecs / 60);
  const diffHours = Math.round(diffMins / 60);
  const diffDays = Math.round(diffHours / 24);

  if (Math.abs(diffSecs) < 60) return rtf.format(diffSecs, 'second');
  if (Math.abs(diffMins) < 60) return rtf.format(diffMins, 'minute');
  if (Math.abs(diffHours) < 24) return rtf.format(diffHours, 'hour');
  return rtf.format(diffDays, 'day');
};

/**
 * Truncates a string to the given length, appending "..." if truncated.
 */
export const truncate = (str: string, maxLength: number): string =>
  str.length > maxLength ? `${str.slice(0, maxLength)}…` : str;

/**
 * Generates initials from a full name.
 * e.g. "Rahul Sharma" → "RS"
 */
export const getInitials = (fullName: string): string =>
  fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');

/**
 * Formats a date string as "Today", "Yesterday", or the formatted date.
 */
export const formatEntryDate = (isoDate: string, language: Language = 'en'): string => {
  const date = new Date(isoDate);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const isSameDay = (a: Date, b: Date): boolean =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  if (isSameDay(date, today)) return language === 'hi' ? 'आज' : 'Today';
  if (isSameDay(date, yesterday)) return language === 'hi' ? 'कल' : 'Yesterday';
  return formatDate(isoDate, language);
};
