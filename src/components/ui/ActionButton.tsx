import type { LucideIcon } from 'lucide-react';

interface ActionButtonProps {
  icon: LucideIcon;
  label: string;
  hint?: string;
  accent: string;
  onClick?: () => void;
}

export function ActionButton({ icon: Icon, label, hint, accent, onClick }: ActionButtonProps) {
  return (
    <button type="button" className="tap glass rounded-card p-4 flex flex-col gap-2 text-left" onClick={onClick}>
      <div className="w-10 h-10 rounded-btn flex items-center justify-center" style={{ background: `${accent}22` }}>
        <Icon size={20} style={{ color: accent }} aria-hidden="true" />
      </div>
      <span className="font-semibold text-sm">{label}</span>
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </button>
  );
}
