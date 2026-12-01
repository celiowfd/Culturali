import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, UserRound } from 'lucide-react';
import { AgentCard, DemoNotice, Eyebrow, FilterSelect, PublicSection } from './components';
import {
  PUBLIC_AGENTS,
  PUBLIC_CATEGORIES,
  PUBLIC_CITIES,
  type PublicCategory,
  type PublicCity,
} from './data';
import { filterAgents, type PublicFilters } from './utils';

export function PublicAgentsPage() {
  const [city, setCity] = useState<PublicCity>('Todas');
  const [category, setCategory] = useState<PublicCategory>('Todas');
  const [query, setQuery] = useState('');

  const filters: PublicFilters = { city, category, query };
  const agents = useMemo(() => filterAgents(PUBLIC_AGENTS, filters), [city, category, query]);

  return (
    <>
      <section className="border-b border-ivory/10 bg-deep-navy/60">
        <div className="public-wrap space-y-md py-14">
          <Eyebrow>Pessoas · Territórios · Identidade</Eyebrow>
          <h1 className="public-title">Quem faz a cultura</h1>
          <p className="max-w-2xl text-body-md text-ivory/75">
            Perfis públicos demonstrativos de agentes e coletivos. Nenhum dado pessoal real está
            exposto nesta superfície.
          </p>
          <DemoNotice />
        </div>
      </section>

      <PublicSection>
        <div className="grid gap-md lg:grid-cols-3">
          <label className="public-card block space-y-xs p-md lg:col-span-1">
            <span className="text-[11px] font-semibold text-muted">Buscar por nome ou território</span>
            <span className="relative block">
              <Search size={15} className="absolute left-sm top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                className="public-input pl-2xl"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ex.: Oliveira, teatro, memória"
                aria-label="Buscar agentes"
              />
            </span>
          </label>
          <FilterSelect label="Cidade" value={city} onChange={setCity} options={PUBLIC_CITIES} />
          <FilterSelect label="Área" value={category} onChange={setCategory} options={PUBLIC_CATEGORIES} />
        </div>

        <div className="mt-xl flex items-center justify-between gap-sm">
          <p className="text-label-sm text-muted">
            {agents.length} {agents.length === 1 ? 'perfil encontrado' : 'perfis encontrados'}
          </p>
          <Link to="/cadastro" className="public-btn public-btn-gold">
            <UserRound size={15} aria-hidden="true" /> Criar meu perfil
          </Link>
        </div>

        {agents.length === 0 ? (
          <div className="public-card mt-md p-xl text-center">
            <p className="text-label-md text-ivory">Nenhum perfil com esses filtros.</p>
            <p className="mt-xs text-label-sm text-muted">Amplie a busca ou limpe os filtros aplicados.</p>
          </div>
        ) : (
          <div className="mt-md grid gap-md md:grid-cols-2 lg:grid-cols-3">
            {agents.map((agent) => (
              <AgentCard key={agent.id} agent={agent} />
            ))}
          </div>
        )}

        <div className="mt-xl max-w-3xl">
          <DemoNotice>
            A publicação real exigirá autorização da pessoa, campos públicos explícitos e revisão humana.
            Isso ainda não está implementado.
          </DemoNotice>
        </div>
      </PublicSection>
    </>
  );
}
