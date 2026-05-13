'use client';
import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

type Props = {
  title: string;
  initialValue: string;
  saveLabel?: string;
  onCancel: () => void;
  onSave: (value: string) => void;
};

export function PromptDialog({ title, initialValue, saveLabel = 'Save', onCancel, onSave }: Props) {
  const [value, setValue] = useState(initialValue);

  return (
    <div className="fixed inset-0 z-40 bg-ink/30 flex items-end sm:items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <h2 className="font-serif text-xl font-medium text-ink mb-4">{title}</h2>
        <Input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="mb-4"
        />
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={onCancel}>Cancel</Button>
          <Button variant="primary" className="flex-1" onClick={() => onSave(value.trim())} disabled={!value.trim()}>
            {saveLabel}
          </Button>
        </div>
      </Card>
    </div>
  );
}
