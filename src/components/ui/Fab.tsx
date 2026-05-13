'use client';
import { type ButtonHTMLAttributes, type ReactNode } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary';
  icon?: ReactNode;
  label: string;
  active?: boolean;
};

export function Fab({ variant = 'primary', icon, label, active = false, className = '', ...props }: Props) {
  const skin =
    variant === 'primary'
      ? active
        ? 'bg-sage-deep text-white shadow-fab ring-2 ring-sage-deep ring-offset-2 ring-offset-surface'
        : 'bg-sage text-white shadow-fab'
      : active
        ? 'bg-sage-deep text-white border border-sage-deep shadow-[0_4px_12px_rgba(60,50,30,0.1)] ring-2 ring-sage-deep ring-offset-2 ring-offset-surface'
        : 'bg-surface text-ink border border-border shadow-[0_4px_12px_rgba(60,50,30,0.1)]';
  return (
    <button
      {...props}
      aria-pressed={active}
      className={`inline-flex items-center gap-2 text-[14px] font-medium font-sans px-4 py-3 rounded-full transition-colors ${skin} ${className}`}
    >
      {icon}
      {label}
    </button>
  );
}
