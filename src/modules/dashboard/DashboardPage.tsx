import { Bell, BellRing, Calendar, CalendarPlus, Clock, FileCheck, Info, Layers, Radar, Target, Theater } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { APPLICATION_STAGES, useWorkspace } from '@/app/providers';
import type { ApplicationStage, EventStatus } from '@/app/providers';
import { media } from '@/lib/media';

const statusTone: Record<EventStatus, string> = {
  Confirmado: 'bg-mint/15 border border-mint/40 text-mint',
  'Em negociação': 'bg-gold/15 border border-gold/45 text-gold-light',
  Realizado: 'bg-electric/15 border border-electric/40 text-electric',
  Cancelado: 'bg-coral/15 border border-coral/40 text-coral',
};

const stageColors: Record<ApplicationStage, string> = {
  triagem: '#9AADC0',
  elaboracao: '#3B82F6',
  inscritos: '#8B5CF6',
  aprovados: '#10D9A3',
};

const stageLabels: Record<ApplicationStage, string> = {
  triagem: 'Em elaboração',
  elaboracao: 'Em elaboração',
  inscritos: 'Inscritos',
  aprovados: 'Aprovados',
};

const shortcuts = [
  { label: 'Novo Evento', icon: CalendarPlus, color: '#F4C66D', to: '/agenda' },
  { label: 'Explorar Radar', icon: Radar, color: '#8B5CF6', to: '/radar' },
  { label: 'Salvar Edital', icon: Bell, color: '#3B82F6', to: '/radar' },
  { label: 'Atualizar Portfólio', icon: Layers, color: '#00FFFF', to: '/portfolio' },
];

function weekday(date: string): string {
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(new Date(`${date}T12:00:00`)).replace('.', '').toUpperCase();
}

function day(date: string): string {
  return date.slice(-2);
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { events, opportunities, applications, achievements } = useWorkspace();

  const urgent = opportunities.filter((item) => item.deadlineDays <= 7);
  const upcoming = [...events].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)).slice(0, 3);
  const submitted = applications.filter((item) => item.stage === 'inscritos' || item.stage === 'aprovados').length;
  const totalApplications = Math.max(applications.length, 1);

  const kpis = [
    { label: 'Eventos na semana', value: events.length, hint: 'Dados da sessão', icon: Calendar, color: '#C9A65B', border: 'border-gold/40', tint: 'bg-gold/15' },
    { label: 'Editais compatíveis', value: opportunities.length, hint: 'Exemplos ilustrativos', icon: Target, color: '#8B5CF6', border: 'border-violet/40', tint: 'bg-violet/15' },
    { label: 'Encerram em 7 dias', value: urgent.length, hint: 'Atenção ao prazo', icon: Clock, color: '#FF6384', border: 'border-coral/40', tint: 'bg-coral/15' },
    { label: 'Projetos enviados', value: submitted, hint: `${achievements.length} realizações no acervo`, icon: FileCheck, color: '#10D9A3', border: 'border-mint/40', tint: 'bg-mint/15' },
  ];

  return (
    <div className="flex flex-col gap-md">
      <div className="glass rounded-lg px-lg py-sm flex items-center gap-sm">
        <Info size={18} className="text-cyan shrink-0" aria-hidden="true" />
        <p className="font-body text-label-sm text-secondary-text">
          <strong className="text-ivory">Dados demonstrativos.</strong> Métricas ilustrativas e estado apenas nesta sessão — nada é persistido.
        </p>
      </div>

      <section className="relative rounded-xl overflow-hidden border border-ivory/15 bg-dark-blue-surface shadow-2xl min-h-44">
        <img src={media.hero} alt="Músico brasileiro com violão sob luz dourada" className="w-full h-44 object-cover object-right" />
        <div className="absolute inset-y-0 left-0 w-3/4 bg-gradient-to-r from-midnight via-deep-navy/85 to-transparent" />
        <div className="hidden sm:flex absolute top-md right-md items-center gap-sm">
          <button type="button" aria-label="Buscar no sistema" onClick={() => navigate('/radar')} className="tap w-9 h-9 rounded-pill glass flex items-center justify-center text-ivory hover:border-gold/50">
            <Radar size={16} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Notificações" className="tap relative w-9 h-9 rounded-pill glass flex items-center justify-center text-ivory hover:border-gold/50">
            <Bell size={16} aria-hidden="true" />
            <span className="w-2 h-2 rounded-pill bg-cyan absolute top-2 right-2" />
          </button>
          <div className="flex items-center gap-sm pl-xs pr-md py-xs rounded-pill glass">
            <img src={media.avatar} alt="João Silva" className="w-7 h-7 rounded-pill object-cover border border-gold/60" />
            <div className="text-left">
              <div className="font-label text-label-sm text-ivory leading-tight">João Silva</div>
              <div className="font-body text-label-sm text-secondary-text leading-tight">Agente Cultural</div>
            </div>
          </div>
        </div>
        <div className="absolute inset-y-0 left-0 p-lg sm:p-xl flex flex-col justify-center max-w-md gap-xs">
          <div className="flex items-center gap-md">
            <div className="w-11 h-11 rounded-lg glass flex items-center justify-center text-gold-light shrink-0">
              <Theater size={24} aria-hidden="true" />
            </div>
            <h1 className="font-display text-display-lg-mobile text-ivory">Palco <span className="text-gold-light">&amp; Fomento</span></h1>
          </div>
          <p className="font-body text-body-sm text-ivory text-pretty">Planeje, produza, capte recursos e fortaleça sua trajetória cultural.</p>
        </div>
      </section>

      <section className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-md">
        <div className="min-w-0">
          <h2 className="font-headline text-headline-md text-ivory">Olá, João!</h2>
          <p className="font-body text-body-sm text-secondary-text">Aqui está o panorama da sua jornada cultural.</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-sm shrink-0">
          {shortcuts.map(({ label, icon: Icon, color, to }) => (
            <button
              key={label}
              type="button"
              onClick={() => navigate(to)}
              className="tap rounded-lg bg-deep-navy/85 backdrop-blur-xl border border-ivory/15 px-md py-sm flex flex-col items-center justify-center gap-xs text-center hover:-translate-y-0.5 transition-transform duration-card-hover"
            >
              <Icon size={16} style={{ color }} aria-hidden="true" />
              <span className="font-label text-label-sm text-ivory">{label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md items-stretch">
          {kpis.map(({ label, value, hint, icon: Icon, color, border, tint }) => (
            <article key={label} className={`h-full rounded-lg bg-deep-navy/85 backdrop-blur-xl border ${border} p-md flex flex-col justify-between gap-xs shadow-lg`}>
              <div className="flex items-center gap-sm">
                <div className={`w-9 h-9 rounded-sm ${tint} border border-ivory/10 flex items-center justify-center shrink-0`} style={{ color }}>
                  <Icon size={16} aria-hidden="true" />
                </div>
                <div className="font-headline text-headline-md text-ivory tabular-nums leading-none">{value}</div>
              </div>
              <div>
                <div className="font-label text-label-md text-ivory">{label}</div>
                <div className="font-body text-label-sm" style={{ color: label === 'Encerram em 7 dias' ? '#FF6384' : '#10D9A3' }}>{hint}</div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-md items-start">
        <div className="xl:col-span-7 flex flex-col gap-md">
          <article className="rounded-lg bg-deep-navy/85 backdrop-blur-xl border border-ivory/15 p-md shadow-xl flex flex-col gap-sm">
            <header className="flex items-center justify-between gap-sm">
              <div className="flex items-center gap-sm">
                <Calendar size={16} className="text-gold-light shrink-0" aria-hidden="true" />
                <h3 className="font-title text-title-md text-ivory">Próximos Eventos da Semana</h3>
              </div>
              <button type="button" onClick={() => navigate('/agenda')} className="tap px-md py-xs rounded-pill bg-dark-blue-surface border border-ivory/15 font-label text-label-sm text-ivory hover:border-gold/50 shrink-0">
                Ver agenda →
              </button>
            </header>
            <div className="flex flex-col gap-sm">
              {upcoming.map((event) => (
                <div key={event.id} className="rounded-btn bg-dark-blue-surface/85 border border-ivory/10 p-sm flex items-center justify-between gap-sm">
                  <div className="flex items-center gap-sm min-w-0">
                    <div className="w-11 h-12 rounded-sm bg-deep-navy border border-ivory/15 flex flex-col items-center justify-center shrink-0 tabular-nums">
                      <span className="font-label text-label-sm text-secondary-text leading-none">{weekday(event.date)}</span>
                      <span className="font-title text-title-md text-ivory leading-tight">{day(event.date)}</span>
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-label text-label-lg text-ivory truncate">{event.title}</h4>
                      <div className="font-body text-label-sm text-secondary-text truncate">{event.location} · {event.time}</div>
                    </div>
                  </div>
                  <span className={`shrink-0 px-md py-xs rounded-pill font-label text-label-sm ${statusTone[event.status]}`}>{event.status}</span>
                </div>
              ))}
              {upcoming.length === 0 && <p className="font-body text-body-sm text-secondary-text py-lg text-center">Nenhum evento nesta sessão.</p>}
            </div>
          </article>

          <article className="relative rounded-lg overflow-hidden border border-gold/30 bg-dark-blue-surface shadow-xl min-h-36">
            <img src={media.artist} alt="Artista brasileira com pintura cultural tradicional" className="w-full h-40 object-cover object-left" />
            <div className="absolute inset-y-0 right-0 w-3/4 bg-gradient-to-l from-midnight via-deep-navy/90 to-transparent" />
            <div className="absolute inset-y-0 right-0 p-lg flex flex-col justify-center items-start max-w-xs gap-xs">
              <h3 className="font-editorial text-headline-md text-ivory">Sua trajetória em destaque.</h3>
              <p className="font-body text-label-sm text-ivory/90 text-pretty">Organize seus eventos, projetos, editais e portfólio em um só lugar.</p>
              <button type="button" onClick={() => navigate('/portfolio')} className="tap mt-xs inline-flex items-center gap-xs px-lg py-xs rounded-pill gold-gradient shadow-lg font-label text-label-md">
                Gerar Portfólio Agora →
              </button>
            </div>
          </article>
        </div>

        <div className="xl:col-span-5 flex flex-col gap-md">
          <article className="rounded-lg bg-deep-navy/85 backdrop-blur-xl border border-ivory/15 p-md shadow-xl flex flex-col gap-sm">
            <header className="flex items-center justify-between gap-sm">
              <div className="flex items-center gap-sm">
                <BellRing size={16} className="text-gold-light shrink-0" aria-hidden="true" />
                <h3 className="font-title text-title-md text-ivory">Prazos de Editais</h3>
              </div>
              <button type="button" onClick={() => navigate('/radar')} className="tap px-md py-xs rounded-pill bg-dark-blue-surface border border-ivory/15 font-label text-label-sm text-ivory hover:border-gold/50 shrink-0">
                Ver todos →
              </button>
            </header>
            <p className="font-body text-label-sm text-secondary-text">Exemplos ilustrativos (não são editais abertos).</p>
            <div className="flex flex-col gap-sm">
              {urgent.map((item, index) => (
                <div key={item.id} className="rounded-btn bg-dark-blue-surface/85 border border-ivory/10 p-sm flex items-center justify-between gap-sm">
                  <div className="flex items-center gap-sm min-w-0">
                    <div className="w-10 h-10 rounded-sm bg-ivory text-midnight font-label text-label-sm flex items-center justify-center shrink-0">
                      {index === 0 ? 'PNAB' : 'FCS'}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-label text-label-md text-ivory truncate">{item.title}</h4>
                      <p className="font-body text-label-sm text-secondary-text truncate">{item.org}</p>
                    </div>
                  </div>
                  <span className="shrink-0 px-sm py-xs rounded-pill bg-coral/15 border border-coral/45 text-coral font-label text-label-sm">{item.deadlineDays} dias</span>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-lg bg-deep-navy/85 backdrop-blur-xl border border-ivory/15 p-md shadow-xl flex flex-col gap-sm">
            <header className="flex items-center gap-sm">
              <FileCheck size={16} className="text-cyan shrink-0" aria-hidden="true" />
              <h3 className="font-title text-title-md text-ivory">Status dos Projetos</h3>
            </header>
            <div className="flex flex-col gap-sm">
              {APPLICATION_STAGES.map((stage) => {
                const count = applications.filter((item) => item.stage === stage).length;
                const color = stageColors[stage];
                return (
                  <div key={stage} className="flex items-center gap-sm">
                    <span className="w-32 font-body text-label-sm text-ivory shrink-0">{stageLabels[stage]}</span>
                    <div className="flex-1 h-2 rounded-pill bg-midnight overflow-hidden">
                      <div className="h-full rounded-pill" style={{ width: `${Math.max(8, (count / totalApplications) * 100)}%`, background: color }} />
                    </div>
                    <span className="font-mono text-mono-sm text-ivory tabular-nums w-4 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
