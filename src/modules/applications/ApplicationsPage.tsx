import { Bot, FileText } from 'lucide-react';
import { HeroBanner } from '@/components/layout/HeroBanner';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/StatusBadge';

const columns = [
  { title: 'Mapeados / Triagem', tone: 'muted' as const, items: ['Edital de Fomento à Música', 'Chamada de Artes Cênicas'] },
  { title: 'Em Elaboração', tone: 'gold' as const, items: ['Prêmio Cultura Digital'] },
  { title: 'Inscritos', tone: 'cyan' as const, items: ['Edital Patrimônio 2026'] },
  { title: 'Aprovados / Prestação', tone: 'mint' as const, items: ['Fomento Cultural 2025'] },
];

export function ApplicationsPage() {
  return (
    <div className="space-y-5">
      <HeroBanner eyebrow="GESTÃO DE INSCRIÇÕES" title="Seu funil de candidaturas" description="Acompanhe cada etapa com transições explicitas e autorizadas." />
      <GlassCard>
        <div className="flex items-center gap-3 mb-4">
          <Bot size={20} style={{ color: '#33D8EE' }} aria-hidden="true" />
          <div className="flex-1">
            <div className="font-semibold text-sm">Chiquitinho — Curadoria</div>
            <div className="text-xs text-muted">Cole o texto do edital e o perfil do projeto para análise de aderência (simulação).</div>
          </div>
          <button type="button" className="tap px-4 py-2 rounded-pill text-xs font-semibold" style={{ background: 'rgba(201,166,91,.18)', color: '#C9A65B' }}>Analisar</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <textarea className="glass rounded-input p-3 text-xs min-h-[80px] w-full" placeholder="Texto do edital..." aria-label="Texto do edital" />
          <textarea className="glass rounded-input p-3 text-xs min-h-[80px] w-full" placeholder="Perfil / projeto..." aria-label="Perfil ou projeto" />
        </div>
      </GlassCard>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {columns.map((col) => (
          <div key={col.title} className="glass rounded-card p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-semibold">{col.title}</h2>
              <StatusBadge tone={col.tone}>{col.items.length}</StatusBadge>
            </div>
            <div className="space-y-2">
              {col.items.map((item) => (
                <div key={item} className="glass rounded-btn p-3 flex items-start gap-2">
                  <FileText size={14} style={{ color: '#9AADC0' }} aria-hidden="true" className="mt-0.5" />
                  <div className="text-xs font-medium">{item}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
