import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
  {
    variants: {
      variant: {
        primary: 'bg-[#0F172A] text-white hover:bg-[#1E293B]',
        accent: 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]',
        violet: 'bg-[#6D28D9] text-white hover:bg-[#5B21B6]',
        outline: 'border border-slate-200 bg-white text-[#0F172A] hover:bg-slate-50',
        subtle: 'bg-slate-100 text-[#0F172A] hover:bg-slate-200/80',
        ghost: 'text-slate-600 hover:text-[#0F172A] hover:bg-slate-100',
        destructive: 'bg-red-600 text-white hover:bg-red-700',
      },
      size: {
        sm: 'h-9 px-3.5 text-xs',
        md: 'h-10 px-4 text-sm',
        lg: 'h-11 px-6 text-sm',
        icon: 'h-9 w-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props} />
  ),
);
Button.displayName = 'Button';

export function Surface({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'bg-white border border-slate-200/90 rounded-xl',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function ProgressBar({
  value,
  max = 100,
  barClassName,
  className,
}: {
  value: number;
  max?: number;
  barClassName?: string;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, max > 0 ? (value / max) * 100 : 0));
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-slate-100', className)}>
      <div
        className={cn(
          'h-full rounded-full bg-[#2563EB] transition-transform duration-300 origin-left',
          barClassName,
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function UserAvatar({
  src,
  name,
  size = 'md',
}: {
  src?: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const [imgFailed, setImgFailed] = React.useState(false);
  const dims =
    size === 'sm' ? 'h-8 w-8 text-xs' : size === 'lg' ? 'h-14 w-14 text-base' : 'h-10 w-10 text-sm';

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || 'DF';

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={cn(dims, 'rounded-full object-cover border border-slate-200 shrink-0')}
      />
    );
  }

  return (
    <div
      className={cn(
        dims,
        'rounded-full bg-[#0F172A] text-white font-semibold flex items-center justify-center shrink-0 select-none',
      )}
    >
      {initials}
    </div>
  );
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (next: T) => void;
  className?: string;
}) {
  return (
    <div className={cn('inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg', className)}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={cn(
            'px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer',
            value === opt.value
              ? 'bg-white text-[#0F172A] shadow-xs'
              : 'text-slate-600 hover:text-[#0F172A]',
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
