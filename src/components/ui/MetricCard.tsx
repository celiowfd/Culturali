import type { LucideIcon } from 'lucide-react';

type Accent = 'gold' | 'violet' | 'coral' | 'mint' | 'cyan' | 'muted';

const accents: Record<Accent, string> = {
  gold: '#C9A65B',
  violet: '#B792FF',
  coral: '#FF778F',
  mint: '#38DEB2',
  cyan: '#33D8EE',
  muted: '#9AADC0',
};

interface MetricCardProps {
  icon: LucideIcon;
  value: number | string;
  label: string;
  accent?: Accent;
  hint?: string;
  demo?: boolean;
}

export function MetricCard({ icon: Icon, value, label, accent = 'gold', hint, demo = false }: MetricCardProps) {
  const color = accents[accent];
  return (
    <div className="glass rounded-card p-4">
      <div className="flex items-center justify-between mb-2">
        <Icon size={20} style={{ color }} aria-hidden="true" />
        {hint && (
          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded-pill"
            style={{ background: `${color}22`, color }}
          >
            {hint}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold tracking-tight" aria-label={`${label}: ${value}`}>
        {value}
      </div>
      <div className="text-xs text-muted">{label}</div>
      {demo && <div className="text-[9px] text-muted mt-1">demonstrativo</div>}
    </div>
  );
}
