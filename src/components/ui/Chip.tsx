import { type HTMLAttributes } from 'react';

type Tone = 'sage' | 'clay' | 'neutral' | 'outline';

type Props = HTMLAttributes<HTMLSpanElement> & { tone?: Tone };

const tones: Record<Tone, string> = {
  sage: 'bg-[#E6EEE9] text-[#4A6B58]',
  clay: 'bg-[#F6E5DC] text-[#8C4A2E]',
  neutral: 'bg-surface-alt text-ink-2',
  outline: 'bg-transparent border border-border text-ink-2',
};

export function Chip({ tone = 'neutral', className = '', ...props }: Props) {
  return (
    <span
      {...props}
      className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full font-sans ${tones[tone]} ${className}`}
    />
  );
}
