'use client';
import { type ButtonHTMLAttributes, type ReactNode } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary';
  icon?: ReactNode;
  label: string;
};

export function Fab({ variant = 'primary', icon, label, className = '', ...props }: Props) {
  const skin =
    variant === 'primary'
      ? 'bg-sage text-white shadow-[0_6px_16px_rgba(107,132,117,0.35)]'
      : 'bg-surface text-ink border border-border shadow-[0_4px_12px_rgba(60,50,30,0.1)]';
  return (
    <button
      {...props}
      className={`inline-flex items-center gap-2 text-[14px] font-medium font-sans px-4 py-3 rounded-full ${skin} ${className}`}
    >
      {icon}
      {label}
    </button>
  );
}
