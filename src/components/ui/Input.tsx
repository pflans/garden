import { type InputHTMLAttributes, type TextareaHTMLAttributes, type ReactNode } from 'react';

const baseField = 'w-full font-sans text-[15px] px-3.5 py-2.5 rounded-[10px] border border-border bg-surface text-ink placeholder:text-[#A8AFAA] focus:outline-none focus:border-sage focus:ring-[3px] focus:ring-sage/20 transition-colors';

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  const { className = '', ...rest } = props;
  return <input {...rest} className={`${baseField} ${className}`} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const { className = '', ...rest } = props;
  return <textarea {...rest} className={`${baseField} min-h-24 resize-y font-sans ${className}`} />;
}

export function Field({ label, hint, children }: { label?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      {label && <label className="block text-[13px] font-medium text-ink-2 mb-1.5">{label}</label>}
      {children}
      {hint && <p className="text-xs text-muted mt-1.5">{hint}</p>}
    </div>
  );
}
