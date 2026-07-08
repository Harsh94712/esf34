// ─── Input Component ──────────────────────────────────────────────────────────
// A controlled input with support for left/right adornments and error state.
// Used inside FormField but also composable on its own.

import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  leftAdornment?: React.ReactNode;
  rightAdornment?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ error = false, leftAdornment, rightAdornment, className, ...props }, ref) => {
    return (
      <div className="relative flex items-center">
        {leftAdornment && (
          <span className="pointer-events-none absolute left-3 flex items-center text-slate-400">
            {leftAdornment}
          </span>
        )}

        <input
          ref={ref}
          aria-invalid={error}
          className={cn(
            // Base
            'w-full rounded-xl border bg-white text-slate-900 text-sm',
            'placeholder:text-slate-400',
            'transition-colors duration-150 outline-none',
            // Normal state
            'border-slate-200 hover:border-slate-300',
            // Focus
            'focus:border-primary-400 focus:ring-2 focus:ring-primary-100',
            // Error
            error && 'border-red-400 focus:border-red-400 focus:ring-red-100',
            // Disabled
            'disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed',
            // Padding — adjusts for adornments
            leftAdornment ? 'pl-10' : 'pl-3.5',
            rightAdornment ? 'pr-10' : 'pr-3.5',
            'py-2.5',
            className,
          )}
          {...props}
        />

        {rightAdornment && (
          <span className="absolute right-3 flex items-center text-slate-400">
            {rightAdornment}
          </span>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';

// ─── Textarea ─────────────────────────────────────────────────────────────────

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ error = false, className, ...props }, ref) => (
    <textarea
      ref={ref}
      aria-invalid={error}
      className={cn(
        'w-full rounded-xl border bg-white text-slate-900 text-sm',
        'placeholder:text-slate-400 resize-none',
        'transition-colors duration-150 outline-none',
        'border-slate-200 hover:border-slate-300',
        'focus:border-primary-400 focus:ring-2 focus:ring-primary-100',
        error && 'border-red-400 focus:border-red-400 focus:ring-red-100',
        'disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed',
        'px-3.5 py-2.5',
        className,
      )}
      {...props}
    />
  ),
);

Textarea.displayName = 'Textarea';
