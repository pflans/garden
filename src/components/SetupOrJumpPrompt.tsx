'use client';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

type Intent = 'setup' | 'jump';

type Props = {
  onChoose: (intent: Intent) => void;
};

const STORAGE_KEY = 'garden:newGardenIntent';

export function getSavedIntent(): Intent | null {
  if (typeof window === 'undefined') return null;
  const v = window.localStorage.getItem(STORAGE_KEY);
  return v === 'setup' || v === 'jump' ? v : null;
}

export function saveIntent(intent: Intent) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, intent);
}

export function SetupOrJumpPrompt({ onChoose }: Props) {
  return (
    <div className="fixed inset-0 z-40 bg-ink/30 flex items-end sm:items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <div className="text-[11px] uppercase tracking-[0.18em] font-semibold text-sage mb-1.5">New garden</div>
        <h2 className="font-serif text-xl font-medium text-ink mb-1">Start with setup?</h2>
        <p className="text-[14px] text-ink-2 mb-5">
          Draw your beds and place plants now, or jump in and add things as you go.
        </p>
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={() => onChoose('jump')}>
            Jump in
          </Button>
          <Button variant="primary" className="flex-1" onClick={() => onChoose('setup')}>
            Set up
          </Button>
        </div>
      </Card>
    </div>
  );
}
