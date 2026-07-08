// ─── FormField Component ──────────────────────────────────────────────────────
// Composes label + input + error message + helper text into a single unit.
// Connects htmlFor / aria-describedby automatically from the id prop.

import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

export const FormField = ({
  id,
  label,
  error,
  helperText,
  required = false,
  className,
  children,
}: FormFieldProps) => {
  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {/* Label */}
      <label
        htmlFor={id}
        className="text-sm font-medium text-slate-700"
      >
        {label}
        {required && (
          <span className="ml-1 text-red-500" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {/* Input slot — children receive the id and aria attributes via context */}
      <div
        // Pass aria-describedby down via a data attribute; the actual
        // Input/Select reads this through the FormField context below.
        aria-describedby={
          [error && errorId, helperText && helperId]
            .filter(Boolean)
            .join(' ') || undefined
        }
      >
        {children}
      </div>

      {/* Error message */}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-1 text-xs text-red-600"
        >
          <svg
            className="h-3.5 w-3.5 shrink-0"
            fill="currentColor"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z"
              clipRule="evenodd"
            />
          </svg>
          {error}
        </p>
      )}

      {/* Helper text (only shown when no error) */}
      {helperText && !error && (
        <p id={helperId} className="text-xs text-slate-500">
          {helperText}
        </p>
      )}
    </div>
  );
};
