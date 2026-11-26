import { useMemo, useState } from 'react';
import { BellRing, BookmarkCheck, Check, Radar as RadarIcon, Search, SlidersHorizontal } from 'lucide-react';
import { useWorkspace } from '@/app/providers';
import type { Opportunity } from '@/app/providers';
import { media } from '@/lib/media';

const AREAS = ['Todas', 'Música', 'Teatro', 'Audiovisual', 'Patrimônio', 'Multilinguagem'] as const;
const SCOPES = ['Todas', 'Nacional', 'Estadual (MG)', 'Municipal'] as const;
const STATUSES = ['Todos', 'Aberto', 'Em Breve', 'Encerrando em 7 dias'] as const;

type Area = (typeof AREAS)[number];
type Scope = (typeof SCOPES)[number];
type Status = (typeof STATUSES)[number];

const areaColor: Record<Exclude<Area, 'Todas'>, string> = {
  Música: 'violet',
  Teatro: 'gold',
  Audiovisual: 'electric',
  Patrimônio: 'mint',
  Multilinguagem: 'gold',
};

const inputClass =
  'rounded-full bg-dark-blue-surface border border-ivory/15 px-lg py-xs font-label text-label-md text-ivory focus:border-gold focus:outline-none';

export function RadarPage() {
  const { opportunities, savedOpportunityIds, toggleSaved, notify } = useWorkspace();
  const [search, setSearch] = useState('');
  const [area, setArea] = useState<Area>('Todas');
  const [scope, setScope] = useState<Scope>('Todas');
  const [status, setStatus] = useState<Status>('Todos');

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return opportunities.filter((item) => {
      if (term && !`${item.title} ${item.org} ${item.area} ${item.scope}`.toLowerCase().includes(term)) return false;
      if (area !== 'Todas' && item.area !== area) return false;
      if (scope !== 'Todas' && !item.scope.includes(scope.replace(' (MG)', ''))) return false;
      if (status === 'Encerrando em 7 dias' && item.deadlineDays > 7) return false;
      return true;
    });
  }, [area, opportunities, scope, search, status]);

  const clearFilters = () => {
    setSearch('');
    setArea('Todas');
    setScope('Todas');
    setStatus('Todos');
  };

  return (
    <div className="flex flex-col gap-xl">
      <header className="flex flex-wrap items-center justify-between gap-lg">
        <div>
          <h1 className="font-headline text-headline-lg text-ivory">Radar de Editais</h1>
          <p className="font-body text-body-md text-secondary-text">Descubra oportunidades para transformar cultura em novos projetos.</p>
        </div>
        <div className="flex items-center gap-md">
          <button
            type="button"
            onClick={() => notify('Alertas de editais estarão disponíveis após integração com fonte oficial.')}
            className="tap inline-flex items-center gap-sm px-xl py-md rounded-pill gold-gradient font-label text-label-lg shadow-lg shrink-0"
          >
            <BellRing size={16} aria-hidden="true" />
            Ativar Alertas
          </button>
          <img src={media.avatar} alt="João Silva" className="w-10 h-10 rounded-full object-cover border border-gold/50 shrink-0" />
        </div>
      </header>

      <section className="rounded-lg bg-deep-navy/85 backdrop-blur-xl border border-ivory/15 p-lg flex flex-col gap-md">
        <div className="relative flex items-center">
          <span aria-hidden="true" className="absolute left-lg text-secondary-text pointer-events-none">
            <Search size={20} />
          </span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Busque editais, instituições ou áreas culturais..."
            className="w-full rounded-pill bg-dark-blue-surface border border-ivory/15 pl-2xl pr-lg py-md text-body-md text-ivory placeholder:text-secondary-text focus:border-gold focus:outline-none"
            aria-label="Buscar editais"
          />
        </div>

        <div className="flex flex-wrap items-center gap-sm">
          <span className="font-label text-label-sm text-secondary-text uppercase mr-xs flex items-center gap-xs">
            <SlidersHorizontal size={13} aria-hidden="true" /> Área:
          </span>
          {AREAS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setArea(item)}
              className={`tap px-md py-xs rounded-pill font-label text-label-md border ${
                area === item ? 'bg-violet/25 border-violet/60 text-ivory' : 'bg-dark-blue-surface border-ivory/15 text-secondary-text hover:text-ivory'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-md pt-xs border-t border-ivory/10">
          <select aria-label="Abrangência" className={inputClass} value={scope} onChange={(event) => setScope(event.target.value as Scope)} style={{ colorScheme: 'dark' }}>
            {SCOPES.map((item) => (
              <option key={item}>{item === 'Todas' ? 'Abrangência: Todas' : item}</option>
            ))}
          </select>
          <select aria-label="Proponente" className={inputClass} defaultValue="PF / MEI" style={{ colorScheme: 'dark' }}>
            <option>PF / MEI</option>
            <option>CNPJ</option>
            <option>Coletivo sem CNPJ</option>
          </select>
          <select aria-label="Status" className={inputClass} value={status} onChange={(event) => setStatus(event.target.value as Status)} style={{ colorScheme: 'dark' }}>
            {STATUSES.map((item) => (
              <option key={item}>{item === 'Todos' ? 'Status: Todos' : item}</option>
            ))}
          </select>
          {(area !== 'Todas' || scope !== 'Todas' || status !== 'Todos' || search) && (
            <button type="button" onClick={clearFilters} className="tap font-label text-label-sm text-gold-light underline underline-offset-2">
              Limpar filtros
            </button>
          )}
          <span className="font-label text-label-sm text-secondary-text">Exemplos ilustrativos de demonstração</span>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-lg items-stretch">
        {filtered.map((item) => (
          <OpportunityCard key={item.id} item={item} saved={savedOpportunityIds.includes(item.id)} onToggle={() => toggleSaved(item)} />
        ))}
      </section>

      {filtered.length === 0 && (
        <div className="rounded-lg bg-deep-navy/85 border border-ivory/15 p-xl text-center">
          <RadarIcon size={24} className="mx-auto text-secondary-text" aria-hidden="true" />
          <p className="font-body text-body-sm text-secondary-text mt-sm">Nenhum edital corresponde aos filtros selecionados.</p>
        </div>
      )}
    </div>
  );
}

interface OpportunityCardProps {
  item: Opportunity;
  saved: boolean;
  onToggle: () => void;
}

function OpportunityCard({ item, saved, onToggle }: OpportunityCardProps) {
  const urgent = item.deadlineDays <= 7;
  const accent = areaColor[item.area as Exclude<Area, 'Todas'>] ?? 'gold';
  const border = urgent ? 'border-violet/35' : accent === 'mint' ? 'border-ivory/15' : 'border-gold/35';

  return (
    <article className={`h-full rounded-lg bg-deep-navy/85 backdrop-blur-xl border ${border} p-lg shadow-xl flex flex-col justify-between gap-md`}>
      <div className="flex flex-col gap-sm">
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <span className="px-md py-xs rounded-pill bg-violet/20 border border-violet/45 text-ivory font-label text-label-sm">
            Ilustrativo · {item.area} · {item.scope}
          </span>
          <span
            className={`px-md py-xs rounded-pill font-label text-label-sm ${
              urgent ? 'bg-coral/15 border border-coral/45 text-coral' : 'bg-mint/15 border border-mint/40 text-mint'
            }`}
          >
            {item.deadlineDays} dias
          </span>
        </div>
        <h2 className="font-headline text-headline-sm text-ivory">{item.title}</h2>
        <p className="font-label text-label-md text-gold-light">{item.org}</p>
        <p className="font-body text-body-sm text-secondary-text text-pretty">
          Oportunidade demonstrativa com dados fictícios. Consulte sempre o edital oficial antes de se inscrever.
        </p>
        <div className="flex items-center gap-sm">
          <span className="px-sm py-xs rounded-pill bg-cyan/10 border border-cyan/30 text-cyan font-label text-label-sm">Fit estimado: {item.fit}%</span>
          <span className="font-label text-label-sm text-secondary-text">não garante elegibilidade</span>
        </div>
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-md pt-md border-t border-ivory/10">
        <div>
          <div className="font-label text-label-sm text-secondary-text">Apoio máximo ilustrativo</div>
          <div className="font-mono text-title-md text-ivory tabular-nums">{item.value}</div>
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={saved}
          className={`tap px-lg py-sm rounded-pill font-label text-label-md flex items-center gap-xs ${
            saved ? 'bg-mint/15 border border-mint/45 text-mint' : 'gold-gradient shadow-md'
          }`}
        >
          {saved ? <BookmarkCheck size={15} aria-hidden="true" /> : <Check size={15} aria-hidden="true" />}
          {saved ? 'Salvo no Meu Funil' : 'Salvar no Meu Funil'}
        </button>
      </footer>
    </article>
  );
}
