import {
  Award,
  Bell,
  Bot,
  Calendar,
  CalendarPlus,
  Clock,
  FileCheck,
  FileText,
  Info,
  Radar,
  Target,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { HeroBanner } from '@/components/layout/HeroBanner';
import { ActionButton } from '@/components/ui/ActionButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { MetricCard } from '@/components/ui/MetricCard';
import { StatusBadge } from '@/components/ui/StatusBadge';

export function DashboardPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-5">
      <div className="glass rounded-card px-4 py-3 flex items-center gap-3">
        <Info size={20} style={{ color: '#33D8EE' }} aria-hidden="true" />
        <p className="text-xs text-muted">
          <strong className="text-white">Dados demonstrativos.</strong> Nenhum dado é persistido neste protótipo.
        </p>
      </div>

      <HeroBanner
        eyebrow="PAINEL OPERACIONAL"
        title="Olá, João!"
        description="Aqui está o panorama da sua jornada cultural."
        badges={['Agente Cultural', 'Readiness 68%']}
      />

      <section>
        <h2 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3 px-1">Atalhos</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <ActionButton icon={CalendarPlus} label="Novo Evento" hint="Agenda & Shows" accent="#C9A65B" onClick={() => navigate('/agenda')} />
          <ActionButton icon={Radar} label="Explorar Radar" hint="Editais" accent="#B792FF" onClick={() => navigate('/radar')} />
          <ActionButton icon={Bell} label="Salvar Edital" hint="Funil" accent="#38DEB2" onClick={() => navigate('/radar')} />
          <ActionButton icon={FileText} label="Atualizar Portfólio" hint="Gerador" accent="#33D8EE" onClick={() => navigate('/portfolio')} />
        </div>
      </section>

      <section>
        <h2 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3 px-1">Indicadores</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <MetricCard icon={Calendar} value={3} label="Eventos na agenda" accent="gold" hint="+2" demo />
          <MetricCard icon={Target} value={7} label="Oportunidades" accent="violet" demo />
          <MetricCard icon={Clock} value={1} label="Prazos urgentes" accent="coral" demo />
          <MetricCard icon={FileCheck} value={2} label="Inscrições" accent="mint" demo />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold">Próximos eventos</h2>
            <button type="button" className="text-xs font-semibold" style={{ color: '#C9A65B' }} onClick={() => navigate('/agenda')}>Ver todos</button>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-btn flex flex-col items-center justify-center shrink-0" style={{ background: 'rgba(201,166,91,.15)' }}>
                <span className="text-[9px] font-bold uppercase" style={{ color: '#C9A65B' }}>Nov</span>
                <span className="text-base font-bold leading-none" style={{ color: '#C9A65B' }}>28</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate">Show — Praça Central</div>
                <div className="text-xs text-muted truncate">São Paulo, SP · 20:00</div>
              </div>
              <StatusBadge tone="mint">Confirmado</StatusBadge>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-btn flex flex-col items-center justify-center shrink-0" style={{ background: 'rgba(183,146,255,.15)' }}>
                <span className="text-[9px] font-bold uppercase" style={{ color: '#B792FF' }}>Dez</span>
                <span className="text-base font-bold leading-none" style={{ color: '#B792FF' }}>05</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate">Oficina de Percussão</div>
                <div className="text-xs text-muted truncate">Centro Cultural · 14:00</div>
              </div>
              <StatusBadge tone="coral">Negociação</StatusBadge>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold">Prazos urgentes</h2>
            <button type="button" className="text-xs font-semibold" style={{ color: '#C9A65B' }} onClick={() => navigate('/radar')}>Radar</button>
          </div>
          <div className="glass rounded-btn p-3 flex items-start gap-3">
            <div className="w-9 h-9 rounded-btn flex items-center justify-center shrink-0" style={{ background: 'rgba(201,166,91,.18)' }}>
              <Award size={16} style={{ color: '#C9A65B' }} aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm truncate">Edital de Fomento à Música</div>
              <div className="text-xs text-muted truncate">Instituição X · Nacional · até R$ 50.000</div>
              <div className="flex items-center gap-2 mt-2">
                <StatusBadge tone="coral">Encerra em 3 dias</StatusBadge>
                <span className="text-[9px] text-muted">Fit Score: 82%</span>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      <GlassCard>
        <h2 className="text-sm font-semibold mb-4">Inscrições no funil</h2>
        <div className="grid grid-cols-4 gap-3">
          {[
            { v: 3, l: 'Triagem', c: '#9AADC0' },
            { v: 2, l: 'Elaboração', c: '#C9A65B' },
            { v: 1, l: 'Inscritos', c: '#33D8EE' },
            { v: 1, l: 'Aprovados', c: '#38DEB2' },
          ].map(({ v, l, c }) => (
            <div key={l} className="text-center">
              <div className="text-xl font-bold" style={{ color: c }}>{v}</div>
              <div className="text-[10px] text-muted mt-1">{l}</div>
              <div className="w-full h-1.5 rounded-pill bg-white/10 mt-2 overflow-hidden">
                <div className="h-full" style={{ width: `${v * 20}%`, background: c }} />
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard>
        <div className="flex items-center justify-between mb-3">
          <span className="font-semibold text-sm">Completude do perfil</span>
          <span className="text-sm font-bold" style={{ color: '#C9A65B' }}>68%</span>
        </div>
        <div className="w-full h-2 rounded-pill bg-white/10 overflow-hidden">
          <div className="h-full rounded-pill" style={{ width: '68%', background: 'linear-gradient(90deg,#C9A65B,#B792FF)' }} />
        </div>
        <p className="text-xs text-muted mt-3">Adicione evidências e projetos para aumentar seu Readiness. (Readiness ≠ Fit Score)</p>
      </GlassCard>

      <GlassCard>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-card flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg,rgba(51,216,238,.25),rgba(183,146,255,.25))' }}>
            <Bot size={28} style={{ color: '#33D8EE' }} aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-sm">Chiquitinho — Seu agente cultural inteligente</div>
            <div className="text-xs text-muted mt-1">
              Organize perfil, estruture projetos, analise editais, monte portfólio. (Modo demonstrativo — sem execução real de IA.)
            </div>
            <button type="button" className="tap mt-3 px-4 py-2 rounded-btn text-xs font-semibold" style={{ background: 'rgba(201,166,91,.18)', color: '#C9A65B' }}>
              Conversar com Chiquitinho
            </button>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
