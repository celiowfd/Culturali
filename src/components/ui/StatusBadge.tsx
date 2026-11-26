import type { ReactNode } from 'react';

type Tone = 'gold' | 'mint' | 'cyan' | 'violet' | 'coral' | 'muted';

const tones: Record<Tone, { bg: string; fg: string }> = {
  gold: { bg: 'rgba(201,166,91,.16)', fg: '#C9A65B' },
  mint: { bg: 'rgba(56,222,178,.16)', fg: '#38DEB2' },
  cyan: { bg: 'rgba(51,216,238,.16)', fg: '#33D8EE' },
  violet: { bg: 'rgba(183,146,255,.16)', fg: '#B792FF' },
  coral: { bg: 'rgba(255,119,143,.16)', fg: '#FF778F' },
  muted: { bg: 'rgba(154,173,192,.16)', fg: '#9AADC0' },
};

interface StatusBadgeProps {
  children: ReactNode;
  tone?: Tone;
}

export function StatusBadge({ children, tone = 'muted' }: StatusBadgeProps) {
  const { bg, fg } = tones[tone];
  return (
    <span className="text-[9px] font-bold px-2 py-1 rounded-pill whitespace-nowrap" style={{ background: bg, color: fg }}>
      {children}
    </span>
  );
}
