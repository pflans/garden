import { type ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'dark';
type Size = 'sm' | 'md' | 'lg';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

const base = 'inline-flex items-center justify-center gap-2 font-medium font-sans transition-colors disabled:opacity-45 disabled:cursor-not-allowed';

const sizes: Record<Size, string> = {
  sm: 'text-[13px] px-3 py-1.5 rounded-[10px]',
  md: 'text-[15px] px-[18px] py-2.5 rounded-xl',
  lg: 'text-base px-[22px] py-3 rounded-[14px]',
};

const variants: Record<Variant, string> = {
  primary: 'bg-sage text-white hover:bg-sage-deep',
  secondary: 'bg-surface text-ink border border-border hover:border-sage hover:text-sage-deep',
  ghost: 'text-ink-2 hover:text-ink hover:bg-surface-alt',
  danger: 'text-danger border border-[#E8DAD8] hover:bg-[#FBF1F1] hover:border-danger',
  dark: 'bg-ink text-paper hover:bg-ink-2',
};

export function Button({ variant = 'primary', size = 'md', className = '', ...props }: Props) {
  return <button {...props} className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} />;
}
