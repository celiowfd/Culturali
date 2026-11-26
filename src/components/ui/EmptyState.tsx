import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

export function EmptyState({ icon: Icon, title, description }: EmptyStateProps) {
  return (
    <div className="glass rounded-card p-8 flex flex-col items-center text-center gap-3">
      <div className="w-12 h-12 rounded-card flex items-center justify-center" style={{ background: 'rgba(51,216,238,.14)' }}>
        <Icon size={24} style={{ color: '#33D8EE' }} aria-hidden="true" />
      </div>
      <div className="font-semibold text-sm">{title}</div>
      <div className="text-xs text-muted max-w-sm">{description}</div>
    </div>
  );
}
