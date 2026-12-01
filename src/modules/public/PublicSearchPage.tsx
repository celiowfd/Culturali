import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { AgentCard, DemoNotice, EventCard, Eyebrow, FilterSelect, OpportunityCard, PublicSection } from './components';
import {
  PUBLIC_AGENTS,
  PUBLIC_CATEGORIES,
  PUBLIC_CITIES,
  PUBLIC_EVENTS,
  PUBLIC_OPPORTUNITIES,
  type PublicCategory,
  type PublicCity,
} from './data';
import { filterAgents, filterEvents, filterOpportunities, type PublicFilters } from './utils';

const tabs = [
  { id: 'eventos', label: 'Eventos' },
  { id: 'agentes', label: 'Agentes' },
  { id: 'oportunidades', label: 'Oportunidades' },
] as const;

type TabId = (typeof tabs)[number]['id'];

export function PublicSearchPage() {
  const [tab, setTab] = useState<TabId>('eventos');
  const [city, setCity] = useState<PublicCity>('Todas');
  const [category, setCategory] = useState<PublicCategory>('Todas');
  const [query, setQuery] = useState('');

  const filters: PublicFilters = { city, category, query };
  const events = useMemo(() => filterEvents(PUBLIC_EVENTS, filters), [city, category, query]);
  const agents = useMemo(() => filterAgents(PUBLIC_AGENTS, filters), [city, category, query]);
  const opportunities = useMemo(
    () => filterOpportunities(PUBLIC_OPPORTUNITIES, filters),
    [city, category, query],
  );

  const total = events.length + agents.length + opportunities.length;

  return (
    <>
      <section className="border-b border-ivory/10 bg-deep-navy/60">
        <div className="public-wrap space-y-md py-14">
          <Eyebrow>Descoberta cultural</Eyebrow>
          <h1 className="public-title">Busca no Culturali</h1>
          <p className="max-w-2xl text-body-md text-ivory/75">
            Encontre eventos, agentes e oportunidades por cidade, área ou palavra-chave.
          </p>
          <DemoNotice />
        </div>
      </section>

      <PublicSection>
        <div className="grid gap-md lg:grid-cols-3">
          <label className="public-card block space-y-xs p-md lg:col-span-1">
            <span className="text-[11px] font-semibold text-muted">Palavra-chave</span>
            <span className="relative block">
              <Search size={15} className="absolute left-sm top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                className="public-input pl-2xl"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ex.: música, memória, edital"
                aria-label="Buscar por palavra-chave"
              />
            </span>
          </label>
          <FilterSelect label="Cidade" value={city} onChange={setCity} options={PUBLIC_CITIES} />
          <FilterSelect label="Categoria" value={category} onChange={setCategory} options={PUBLIC_CATEGORIES} />
        </div>

        <div className="mt-xl flex flex-wrap items-center justify-between gap-md">
          <div className="flex flex-wrap gap-xs" role="tablist" aria-label="Tipo de resultado">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={`rounded-pill border px-md py-xs text-label-sm font-semibold tap ${
                  tab === item.id
                    ? 'border-gold/40 bg-gold/15 text-gold-light'
                    : 'border-ivory/15 text-ivory/70 hover:text-ivory'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <p className="text-label-sm text-muted">
            {total} {total === 1 ? 'resultado' : 'resultados'} no acervo demonstrativo
          </p>
        </div>

        <div className="mt-lg" role="tabpanel">
          {tab === 'eventos' ? (
            events.length === 0 ? <EmptyState /> : (
              <div className="grid gap-md md:grid-cols-2 lg:grid-cols-3">
                {events.map((event) => <EventCard key={event.id} event={event} />)}
              </div>
            )
          ) : null}

          {tab === 'agentes' ? (
            agents.length === 0 ? <EmptyState /> : (
              <div className="grid gap-md md:grid-cols-2 lg:grid-cols-3">
                {agents.map((agent) => <AgentCard key={agent.id} agent={agent} />)}
              </div>
            )
          ) : null}

          {tab === 'oportunidades' ? (
            opportunities.length === 0 ? <EmptyState /> : (
              <div className="grid gap-md md:grid-cols-2 lg:grid-cols-3">
                {opportunities.map((opportunity) => <OpportunityCard key={opportunity.id} opportunity={opportunity} />)}
              </div>
            )
          ) : null}
        </div>

        <div className="mt-xl">
          <Link to="/cadastro" className="public-btn public-btn-gold">
            Criar perfil cultural
          </Link>
        </div>
      </PublicSection>
    </>
  );
}

function EmptyState() {
  return (
    <div className="public-card p-xl text-center">
      <p className="text-label-md text-ivory">Nenhum resultado com os filtros atuais.</p>
      <p className="mt-xs text-label-sm text-muted">Tente outra cidade, categoria ou termo.</p>
    </div>
  );
}
