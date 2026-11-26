import { Image, Plus, Video } from 'lucide-react';
import { HeroBanner } from '@/components/layout/HeroBanner';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/StatusBadge';

const achievements = [
  { title: 'Show — Praça Central', year: '2026', place: 'São Paulo, SP', tone: 'mint' as const },
  { title: 'Oficina de Percussão', year: '2026', place: 'Belo Horizonte, MG', tone: 'gold' as const },
  { title: 'Festival Cultura Viva', year: '2025', place: 'Oliveira, MG', tone: 'violet' as const },
];

const templates = ['Minimalista', 'Editorial Cultural', 'Vibrante / Musical'];

export function PortfolioPage() {
  return (
    <div className="space-y-5">
      <HeroBanner eyebrow="GERADOR DE PORTFÓLIO" title="Sua trajetória cultural" description="Organize realizações, evidências e vídeos para comprovar e apresentar seu trabalho." />
      <div className="flex justify-end">
        <button type="button" className="tap glass rounded-pill px-4 py-2 flex items-center gap-2 text-xs font-semibold" style={{ color: '#C9A65B' }}>
          <Plus size={14} aria-hidden="true" /> Nova realização
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {achievements.map((a) => (
          <GlassCard key={a.title}>
            <div className="w-full h-24 rounded-btn mb-3 flex items-center justify-center" style={{ background: 'linear-gradient(135deg,rgba(51,216,238,.15),rgba(183,146,255,.15))' }}>
              <Image size={24} style={{ color: '#9AADC0' }} aria-hidden="true" />
            </div>
            <div className="font-semibold text-sm">{a.title}</div>
            <div className="text-xs text-muted mt-1">{a.year} · {a.place}</div>
            <div className="flex items-center gap-2 mt-3"><StatusBadge tone={a.tone}>Com evidência</StatusBadge></div>
          </GlassCard>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <GlassCard>
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2"><Video size={18} style={{ color: '#FF778F' }} aria-hidden="true" /> Vídeos</h2>
          <input className="w-full glass rounded-input px-4 py-3 text-sm" placeholder="Cole uma URL do YouTube" aria-label="URL do YouTube" />
          <p className="text-[10px] text-muted mt-2">Suporte: watch, youtu.be, embed, shorts, live. Título informado pelo usuário.</p>
        </GlassCard>
        <GlassCard>
          <h2 className="text-sm font-semibold mb-3">Templates</h2>
          <div className="space-y-2">
            {templates.map((t, i) => (
              <button key={t} type="button" className="tap w-full glass rounded-btn p-3 text-left text-xs font-medium" style={{ color: i === 1 ? '#C9A65B' : undefined }}>
                {t}
              </button>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
