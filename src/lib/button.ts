import clsx from 'clsx';

export type BtnVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
export type BtnSize = 'sm' | 'md' | 'lg';

export function buttonClass(variant: BtnVariant = 'primary', size: BtnSize = 'md') {
  return clsx(
    'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60',
    size === 'sm' && 'h-9 px-3 text-sm',
    size === 'md' && 'h-11 px-4 text-sm',
    size === 'lg' && 'h-12 px-6 text-base',
    variant === 'primary' && 'bg-primary text-white hover:bg-primary-dark',
    variant === 'secondary' && 'bg-primary-soft text-primary hover:brightness-95',
    variant === 'outline' && 'border border-line-strong bg-transparent text-text hover:bg-card-alt',
    variant === 'danger' && 'bg-danger text-white hover:brightness-95',
    variant === 'ghost' && 'text-soft hover:bg-card-alt',
  );
}

