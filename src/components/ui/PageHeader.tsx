'use client';
import { type ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';

type Props = {
  title?: string;
  backHref?: string;
  eyebrow?: string;
  right?: ReactNode;
};

export function PageHeader({ title, backHref, eyebrow, right }: Props) {
  return (
    <header className="bg-surface border-b border-border px-5 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        {backHref && (
          <Link
            href={backHref}
            className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-ink-2 hover:bg-surface-alt"
          >
            <ChevronLeft size={18} />
          </Link>
        )}
        <div className="min-w-0">
          {eyebrow && (
            <div className="text-[10px] uppercase tracking-[0.14em] font-semibold text-sage truncate">
              {eyebrow}
            </div>
          )}
          {title && (
            <h1 className="font-serif font-medium text-base sm:text-xl text-ink leading-tight truncate">
              {title}
            </h1>
          )}
        </div>
      </div>
      {right && <div className="flex items-center gap-1.5 flex-shrink-0">{right}</div>}
    </header>
  );
}
