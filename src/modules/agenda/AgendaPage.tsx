import { CalendarDays, Filter, Plus } from 'lucide-react';
import { HeroBanner } from '@/components/layout/HeroBanner';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { useState } from 'react';

const categories = ['Todos', 'Show', 'Oficina', 'Espetáculo', 'Reunião', 'Prazo de Edital'];

export function AgendaPage() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [view, setView] = useState<'Mensal' | 'Semanal' | 'Lista'>('Mensal');

  return (
    <div className="space-y-5">
      <HeroBanner eyebrow="AGENDA & SHOWS" title="Sua agenda cultural" description="Planeje, produza e registre cada realização." />
      <div className="flex flex-wrap items-center gap-2">
        <div className="glass rounded-pill p-1 flex gap-1">
          {(['Mensal', 'Semanal', 'Lista'] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              className="tap px-3 py-1.5 rounded-pill text-xs font-semibold"
              style={{ background: view === v ? 'rgba(201,166,91,.18)' : 'transparent', color: view === v ? '#C9A65B' : '#9AADC0' }}
            >
              {v}
            </button>
          ))}
        </div>
        <div className="glass rounded-pill px-3 py-2 flex items-center gap-2 text-xs text-muted">
          <Filter size={14} aria-hidden="true" /> {categories.join(' · ')}
        </div>
        <button type="button" onClick={() => setSheetOpen(true)} className="tap glass rounded-pill px-4 py-2 flex items-center gap-2 text-xs font-semibold" style={{ color: '#C9A65B' }}>
          <Plus size={14} aria-hidden="true" /> Novo evento
        </button>
      </div>
      <GlassCard>
        <div className="flex items-center gap-2 mb-4 text-sm font-semibold"><CalendarDays size={18} style={{ color: '#C9A65B' }} aria-hidden="true" /> Novembro 2026 — visão {view.toLowerCase()}</div>
        <div className="grid grid-cols-7 gap-2 text-center text-[10px] text-muted mb-2">
          {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => <div key={i}>{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => (
            <div key={day} className={`rounded-btn py-2 text-xs ${[28].includes(day) ? 'font-bold' : 'text-muted'}`} style={[28].includes(day) ? { background: 'rgba(201,166,91,.18)', color: '#C9A65B' } : undefined}>
              {day}
            </div>
          ))}
        </div>
      </GlassCard>
      <GlassCard>
        <h2 className="text-sm font-semibold mb-4">Atividades</h2>
        <div className="space-y-3">
          {[
            { d: '28 NOV', t: 'Show — Praça Central', l: 'São Paulo, SP · 20:00', s: 'Confirmado', tone: 'mint' as const },
            { d: '05 DEZ', t: 'Oficina de Percussão', l: 'Centro Cultural · 14:00', s: 'Em negociação', tone: 'coral' as const },
          ].map((e) => (
            <div key={e.t} className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-btn flex flex-col items-center justify-center shrink-0" style={{ background: 'rgba(201,166,91,.15)' }}>
                <span className="text-[9px] text-muted">{e.d.split(' ')[1]}</span>
                <span className="text-base font-bold leading-none" style={{ color: '#C9A65B' }}>{e.d.split(' ')[0]}</span>
              </div>
              <div className="flex-1 min-w-0"><div className="font-semibold text-sm truncate">{e.t}</div><div className="text-xs text-muted truncate">{e.l}</div></div>
              <StatusBadge tone={e.tone}>{e.s}</StatusBadge>
            </div>
          ))}
        </div>
      </GlassCard>
      <BottomSheet open={sheetOpen} title="Novo evento" onClose={() => setSheetOpen(false)}>
        <div className="space-y-3">
          <input className="w-full glass rounded-input px-4 py-3 text-sm" placeholder="Nome do evento" aria-label="Nome do evento" />
          <div className="grid grid-cols-2 gap-3">
            <input className="glass rounded-input px-4 py-3 text-sm" type="date" aria-label="Data" />
            <input className="glass rounded-input px-4 py-3 text-sm" type="time" aria-label="Horário" />
          </div>
          <select className="w-full glass rounded-input px-4 py-3 text-sm" aria-label="Categoria">
            {categories.slice(1).map((c) => <option key={c}>{c}</option>)}
          </select>
          <button type="button" className="tap w-full py-3 rounded-pill text-sm font-semibold" style={{ background: 'rgba(201,166,91,.18)', color: '#C9A65B' }}>Criar evento (demonstrativo)</button>
        </div>
      </BottomSheet>
    </div>
  );
}
