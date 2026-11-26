import { Award, Bookmark, Search, SlidersHorizontal } from 'lucide-react';
import { HeroBanner } from '@/components/layout/HeroBanner';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/StatusBadge';

const opportunities = [
  { title: 'Edital de Fomento à Música', org: 'Instituição X', value: 'até R$ 50.000', deadline: '3 dias', area: 'MÚSICA', scope: 'NACIONAL', fit: '82%' },
  { title: 'Chamada de Artes Cênicas', org: 'Fundação Y', value: 'até R$ 30.000', deadline: '12 dias', area: 'TEATRO', scope: 'ESTADUAL', fit: '74%' },
  { title: 'Prêmio Cultura Digital', org: 'Secretaria Z', value: 'até R$ 20.000', deadline: '21 dias', area: 'CULTURA DIGITAL', scope: 'MUNICIPAL', fit: '61%' },
];

export function RadarPage() {
  return (
    <div className="space-y-5">
      <HeroBanner eyebrow="RADAR DE EDITAIS" title="Oportunidades para sua cultura" description="Descubra, filtre e salve editais compatíveis com seu perfil." />
      <div className="flex flex-wrap gap-2">
        <div className="glass rounded-pill px-4 py-2 flex items-center gap-2 flex-1 min-w-[200px]">
          <Search size={16} style={{ color: '#9AADC0' }} aria-hidden="true" />
          <input className="bg-transparent outline-none text-sm flex-1" placeholder="Buscar edital, instituição..." aria-label="Buscar" />
        </div>
        <button type="button" className="tap glass rounded-pill px-4 py-2 flex items-center gap-2 text-xs text-muted"><SlidersHorizontal size={14} aria-hidden="true" /> Filtros</button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {opportunities.map((o) => (
          <GlassCard key={o.title}>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-btn flex items-center justify-center shrink-0" style={{ background: 'rgba(201,166,91,.18)' }}>
                <Award size={18} style={{ color: '#C9A65B' }} aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">{o.title}</div>
                <div className="text-xs text-muted mt-0.5">{o.org} · {o.area} · {o.scope}</div>
                <div className="text-xs text-muted mt-0.5">Valor: {o.value}</div>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <StatusBadge tone="coral">Encerra em {o.deadline}</StatusBadge>
                  <StatusBadge tone="violet">Fit Score: {o.fit}</StatusBadge>
                  <span className="text-[9px] text-muted">fonte não verificada</span>
                </div>
              </div>
              <button type="button" className="tap w-9 h-9 rounded-full glass flex items-center justify-center shrink-0" aria-label={`Salvar ${o.title}`}>
                <Bookmark size={16} aria-hidden="true" />
              </button>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
