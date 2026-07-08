// ─── Class Name Utility ───────────────────────────────────────────────────────
// Combines clsx (conditional classes) with tailwind-merge (deduplication).
// This is the standard pattern for Tailwind + conditional classes in React.
//
// Usage:
//   cn('px-4 py-2', isActive && 'bg-primary-500', className)

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));
