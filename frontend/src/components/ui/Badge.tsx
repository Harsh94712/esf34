// ─── Badge Component ──────────────────────────────────────────────────────────
// Small label chips used for status indicators, categories, counts.

import { cn } from '@/utils/cn';

type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}

const variantStyles: Record<BadgeVariant, string> = {
  default:  'bg-slate-100 text-slate-700',
  primary:  'bg-primary-100 text-primary-700',
  success:  'bg-emerald-100 text-emerald-700',
  warning:  'bg-amber-100 text-amber-700',
  danger:   'bg-red-100 text-red-700',
  info:     'bg-sky-100 text-sky-700',
};

export const Badge = ({ variant = 'default', className, children }: BadgeProps) => (
  <span
    className={cn(
      'inline-flex items-center rounded-full px-2.5 py-0.5',
      'text-xs font-medium',
      variantStyles[variant],
      className,
    )}
  >
    {children}
  </span>
);
