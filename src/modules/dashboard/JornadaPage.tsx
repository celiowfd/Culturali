import {
  Bot,
  BriefcaseBusiness,
  CalendarCheck,
  ChartNoAxesColumnIncreasing,
  FileText,
  Lightbulb,
  Route,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { useWorkspace } from '@/app/providers';
import { HeroBanner } from '@/components/layout/HeroBanner';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/StatusBadge';

const timeline = [
  { title: 'Evento concluído — Show Praça Central', detail: 'Há 2 dias · Evidências disponíveis para importação', tone: 'mint' as const, badge: 'Realizado' },
  { title: 'Edital salvo no funil', detail: 'Há 5 dias · Fit Score 82%', tone: 'violet' as const, badge: 'Mapeado' },
  { title: 'Projeto “Cultura em Movimento” criado', detail: 'Há 12 dias', tone: 'gold' as const, badge: 'Projeto' },
];

export function JornadaPage() {
  const { events, applications, achievements } = useWorkspace();

  const stages = [
    { icon: Lightbulb, title: 'Ideia', hint: 'Intenção cultural', accent: '#C9A65B', status: 'Concluído', tone: 'mint' as const },
    { icon: FileText, title: 'Projeto', hint: 'Estrutura e metas', accent: '#C9A65B', status: 'Concluído', tone: 'mint' as const },
    { icon: Target, title: 'Oportunidade', hint: 'Radar de editais', accent: '#8B5CF6', status: `${applications.length} em andamento`, tone: 'cyan' as const },
    { icon: CalendarCheck, title: 'Execução', hint: 'Agenda & shows', accent: '#00FFFF', status: `${events.filter((event) => event.status === 'Confirmado').length} ativos`, tone: 'cyan' as const },
    { icon: ShieldCheck, title: 'Evidência', hint: 'Comprovação', accent: '#10D9A3', status: `${achievements.length} no acervo`, tone: 'mint' as const },
    { icon: BriefcaseBusiness, title: 'Portfólio', hint: 'Trajetória', accent: '#10D9A3', status: `${achievements.length} realizações`, tone: 'muted' as const },
    { icon: ChartNoAxesColumnIncreasing, title: 'Impacto', hint: 'Resultado territorial', accent: '#FF6384', status: 'A medir', tone: 'muted' as const },
  ];

  const metrics = [
    { v: events.filter((event) => event.status === 'Confirmado').length, l: 'Projetos ativos', c: '#C9A65B' },
    { v: applications.length, l: 'Inscrições', c: '#8B5CF6' },
    { v: events.length, l: 'Eventos', c: '#00FFFF' },
    { v: achievements.length, l: 'Evidências', c: '#10D9A3' },
  ];

  return (
    <div className="space-y-5">
      <div className="glass rounded-card px-4 py-3 flex items-center gap-3">
        <Route size={20} style={{ color: '#33D8EE' }} aria-hidden="true" />
        <p className="text-xs text-muted">
          <strong className="text-white">Layout aprovado — Jornada Cultural.</strong> Protótipo visual, dados demonstrativos.
        </p>
      </div>

      <HeroBanner
        eyebrow="JORNADA CULTURAL"
        title="Sua cultura em movimento."
        description="Acompanhe cada etapa da sua trajetória: da ideia ao projeto, das oportunidades à execução, das evidências ao impacto."
      />

      <section>
        <h2 className="text-xs font-semibold text-muted uppercase tracking-wider mb-4 px-1">Etapas da jornada</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {stages.map(({ icon: Icon, title, hint, accent, status, tone }) => (
            <GlassCard key={title} className="flex flex-col gap-2">
              <div className="w-10 h-10 rounded-btn flex items-center justify-center" style={{ background: `${accent}22` }}>
                <Icon size={20} style={{ color: accent }} aria-hidden="true" />
              </div>
              <div className="text-sm font-semibold">{title}</div>
              <div className="text-[10px] text-muted">{hint}</div>
              <div className="mt-auto"><StatusBadge tone={tone}>{status}</StatusBadge></div>
            </GlassCard>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <GlassCard className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold">Progresso da jornada</h2>
            <span className="text-xs font-bold" style={{ color: '#C9A65B' }}>57%</span>
          </div>
          <div className="w-full h-2.5 rounded-pill bg-white/10 overflow-hidden">
            <div className="h-full rounded-pill" style={{ width: '57%', background: 'linear-gradient(90deg,#C9A65B,#33D8EE,#B792FF,#38DEB2)' }} />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
            {metrics.map(({ v, l, c }) => (
              <div key={l}>
                <div className="text-xl font-bold" style={{ color: c }}>{v}</div>
                <div className="text-[10px] text-muted">{l}</div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-11 h-11 rounded-btn flex items-center justify-center" style={{ background: 'linear-gradient(135deg,rgba(51,216,238,.25),rgba(183,146,255,.25))' }}>
              <Bot size={24} style={{ color: '#33D8EE' }} aria-hidden="true" />
            </div>
            <div>
              <div className="font-bold text-sm">Chiquitinho</div>
              <div className="text-[10px] text-muted">Seu agente cultural inteligente</div>
            </div>
          </div>
          <p className="text-xs text-muted mb-3">
            Próximo passo sugerido: vincule evidências ao evento realizado para fortalecer seu portfólio.
          </p>
          <button type="button" className="tap w-full py-2.5 rounded-btn text-xs font-semibold" style={{ background: 'rgba(201,166,91,.18)', color: '#C9A65B' }}>
            Pedir orientação
          </button>
          <div className="text-[9px] text-muted mt-2 text-center">Modo demonstrativo — sem IA real</div>
        </GlassCard>
      </div>

      <GlassCard>
        <h2 className="text-sm font-semibold mb-4">Linha do tempo recente</h2>
        <div className="space-y-3">
          {timeline.map(({ title, detail, tone, badge }) => (
            <div key={title} className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: tone === 'mint' ? '#38DEB2' : tone === 'violet' ? '#B792FF' : '#C9A65B' }} />
              <div className="flex-1">
                <div className="text-sm font-medium">{title}</div>
                <div className="text-[10px] text-muted">{detail}</div>
              </div>
              <StatusBadge tone={tone}>{badge}</StatusBadge>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
