'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { MoreHorizontal } from 'lucide-react';

type MenuItem = {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  danger?: boolean;
};

export function OverflowMenu({ items }: { items: (MenuItem | 'divider')[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={`w-8 h-8 inline-flex items-center justify-center rounded-lg text-ink-2 ${open ? 'bg-surface-alt text-ink' : 'hover:bg-surface-alt'}`}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <MoreHorizontal size={20} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute top-10 right-0 z-30 bg-surface border border-border rounded-xl shadow-[0_10px_28px_rgba(60,50,30,0.12)] p-1.5 min-w-[180px]"
        >
          {items.map((item, i) =>
            item === 'divider' ? (
              <div key={`d-${i}`} className="h-px bg-border-subtle my-1 mx-1.5" />
            ) : (
              <button
                key={item.label}
                onClick={() => {
                  setOpen(false);
                  item.onClick();
                }}
                className={`flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-[13px] hover:bg-surface-alt ${item.danger ? 'text-danger' : 'text-ink'}`}
              >
                {item.icon && (
                  <span className={`w-4 ${item.danger ? 'text-danger' : 'text-sage-deep'}`}>{item.icon}</span>
                )}
                {item.label}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}
