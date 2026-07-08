// ─── Avatar Component ─────────────────────────────────────────────────────────
// Displays a user avatar image with initials fallback.
// Sizes: sm (24px), md (32px), lg (40px), xl (56px), 2xl (80px)

import { useState } from 'react';
import { cn } from '@/utils/cn';
import { getInitials } from '@/utils/formatters';

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl';

interface AvatarProps {
  src?: string | null;
  name: string;
  size?: AvatarSize;
  className?: string;
}

const sizeStyles: Record<AvatarSize, string> = {
  sm:  'h-6 w-6 text-xs',
  md:  'h-8 w-8 text-xs',
  lg:  'h-10 w-10 text-sm',
  xl:  'h-14 w-14 text-base',
  '2xl': 'h-20 w-20 text-xl',
};

// Deterministic color from name — avoids random colors that change on re-render
const getAvatarColor = (name: string): string => {
  const colors = [
    'bg-primary-100 text-primary-700',
    'bg-violet-100 text-violet-700',
    'bg-emerald-100 text-emerald-700',
    'bg-amber-100 text-amber-700',
    'bg-rose-100 text-rose-700',
    'bg-sky-100 text-sky-700',
  ];
  const index =
    name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
  return colors[index] ?? colors[0]!;
};

export const Avatar = ({ src, name, size = 'md', className }: AvatarProps) => {
  const [imgError, setImgError] = useState(false);
  const initials = getInitials(name);
  const colorClass = getAvatarColor(name);
  const showImage = src && !imgError;

  return (
    <div
      role="img"
      aria-label={name}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center',
        'rounded-full overflow-hidden font-semibold select-none',
        sizeStyles[size],
        !showImage && colorClass,
        className,
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt={name}
          className="h-full w-full object-cover"
          onError={() => setImgError(true)}
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </div>
  );
};

// Avatar with online indicator dot
export const AvatarWithStatus = ({
  online = false,
  ...props
}: AvatarProps & { online?: boolean }) => (
  <div className="relative inline-block">
    <Avatar {...props} />
    {online && (
      <span
        aria-label="Online"
        className={cn(
          'absolute bottom-0 right-0 block rounded-full bg-emerald-400',
          'ring-2 ring-white',
          props.size === 'sm' ? 'h-1.5 w-1.5' : 'h-2.5 w-2.5',
        )}
      />
    )}
  </div>
);
