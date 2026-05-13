import { type HTMLAttributes } from 'react';

type Props = HTMLAttributes<HTMLDivElement> & {
  soft?: boolean;
};

export function Card({ soft = false, className = '', ...props }: Props) {
  const base = 'rounded-2xl p-5';
  const skin = soft ? 'bg-surface-alt' : 'bg-surface border border-border';
  return <div {...props} className={`${base} ${skin} ${className}`} />;
}
