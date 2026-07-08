// ─── PageWrapper Component ────────────────────────────────────────────────────
// Wraps individual page content with consistent max-width, spacing,
// an optional back button, and a page header section.

import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { Button } from '@/components/ui';

interface PageWrapperProps {
  children: ReactNode;
  /** Descriptive heading shown at the top of the page */
  heading?: string;
  /** Subtitle below the heading */
  subheading?: string;
  /** Right-side header action slot (e.g. a CTA button) */
  action?: ReactNode;
  /** Show a back button that calls navigate(-1) */
  showBack?: boolean;
  /** Optional back route override */
  backTo?: string;
  /** Additional class names */
  className?: string;
  /** Constrain max width (default: true) */
  constrained?: boolean;
}

export const PageWrapper = ({
  children,
  heading,
  subheading,
  action,
  showBack = false,
  backTo,
  className,
  constrained = true,
}: PageWrapperProps) => {
  const navigate = useNavigate();

  const handleBack = (): void => {
    if (backTo) {
      navigate(backTo);
    } else {
      navigate(-1);
    }
  };

  return (
    <div
      className={cn(
        constrained && 'max-w-4xl mx-auto',
        className,
      )}
    >
      {/* Back button */}
      {showBack && (
        <button
          onClick={handleBack}
          className={cn(
            'mb-4 flex items-center gap-1.5 text-sm text-slate-500',
            'hover:text-slate-900 transition-colors',
          )}
          aria-label="Go back"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
      )}

      {/* Page header */}
      {(heading || action) && (
        <div className="mb-6 flex items-start justify-between gap-4">
          {heading && (
            <div>
              <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                {heading}
              </h2>
              {subheading && (
                <p className="mt-1 text-sm text-slate-500">{subheading}</p>
              )}
            </div>
          )}
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}

      {children}
    </div>
  );
};

// ─── Empty State ──────────────────────────────────────────────────────────────

interface EmptyStateProps {
  emoji?: string;
  title: string;
  subtitle?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const EmptyState = ({ emoji = '🌱', title, subtitle, action }: EmptyStateProps) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <span className="mb-4 text-5xl" aria-hidden="true">{emoji}</span>
    <h3 className="text-base font-semibold text-slate-900">{title}</h3>
    {subtitle && <p className="mt-1 max-w-sm text-sm text-slate-500">{subtitle}</p>}
    {action && (
      <Button
        variant="primary"
        size="sm"
        className="mt-4"
        onClick={action.onClick}
      >
        {action.label}
      </Button>
    )}
  </div>
);
