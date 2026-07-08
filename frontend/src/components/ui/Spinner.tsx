// ─── Spinner Component ────────────────────────────────────────────────────────

import { cn } from '@/utils/cn';

type SpinnerSize = 'sm' | 'md' | 'lg';

interface SpinnerProps {
  size?: SpinnerSize;
  className?: string;
  label?: string; // accessible label for screen readers
}

const sizeStyles: Record<SpinnerSize, string> = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-10 w-10 border-[3px]',
};

export const Spinner = ({
  size = 'md',
  className,
  label = 'Loading',
}: SpinnerProps) => (
  <span
    role="status"
    aria-label={label}
    className={cn(
      'inline-block animate-spin rounded-full',
      'border-current border-t-transparent',
      sizeStyles[size],
      className,
    )}
  />
);

// Full-page loading overlay
export const PageSpinner = () => (
  <div className="flex-center min-h-screen bg-slate-50">
    <div className="flex flex-col items-center gap-4">
      <Spinner size="lg" className="text-primary-500" />
      <p className="text-sm text-slate-500">Loading MindBridge AI...</p>
    </div>
  </div>
);
