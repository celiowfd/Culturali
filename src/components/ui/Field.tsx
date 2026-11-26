import type { ReactNode } from 'react';

interface FieldProps {
  label: string;
  children: ReactNode;
  error?: string;
  hint?: string;
}

export function Field({ label, children, error, hint }: FieldProps) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-semibold text-muted">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="block text-[10px]" style={{ color: '#FF778F' }}>
          {error}
        </span>
      ) : hint ? (
        <span className="block text-[10px] text-muted">{hint}</span>
      ) : null}
    </label>
  );
}
