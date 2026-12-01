import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Clock3, Info, MapPin, Sparkles, UserRound } from 'lucide-react';
import { media } from '@/lib/media';
import type { PublicAgent, PublicEvent, PublicOpportunity } from './data';
import { formatEventDate } from './utils';

export function PublicBrandMark({ size = 40 }: { size?: number }) {
  return (
    <img
      src={media.simbolo}
      alt=""
      width={size}
      height={size}
      className="shrink-0 rounded-[22%] border border-gold/30 bg-deep-navy object-contain"
      title="Símbolo patrimonial de referência — provisório (ADR-0010)"
    />
  );
}

interface PublicSectionProps {
  id?: string;
  tone?: 'plain' | 'soft';
  children: ReactNode;
}

export function PublicSection({ id, tone = 'plain', children }: PublicSectionProps) {
  return (
    <section id={id} className={`public-section ${tone === 'soft' ? 'public-section-soft' : ''}`}>
      <div className="public-wrap">{children}</div>
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="public-eyebrow">{children}</p>;
}

export function DemoNotice({ children }: { children?: ReactNode }) {
  return (
    <p className="flex items-start gap-xs rounded-btn border border-gold/20 bg-gold/5 px-sm py-xs text-[11px] text-gold-light">
      <Info size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{children ?? 'Conteúdo fictício de demonstração. Nenhuma integração foi executada.'}</span>
    </p>
  );
}

export function EventCard({ event }: { event: PublicEvent }) {
  return (
    <article className="public-card overflow-hidden">
      <div
        className="relative h-32 overflow-hidden bg-gradient-to-br from-deep-navy via-surface to-midnight"
        aria-hidden="true"
      >
        <img src={event.image} alt="" className="h-full w-full object-cover opacity-70" loading="lazy" />
        <span className="absolute left-sm top-sm rounded-pill bg-midnight/80 px-sm py-xs text-[10px] font-semibold text-gold-light backdrop-blur">
          {formatEventDate(event.date, event.time)}
        </span>
      </div>
      <div className="space-y-sm p-lg">
        <h3 className="font-headline text-headline-sm text-ivory">{event.title}</h3>
        <p className="flex items-center gap-xs text-[12px] text-muted">
          <MapPin size={13} aria-hidden="true" /> {event.venue} · {event.city}
        </p>
        <p className="text-label-sm text-ivory/70">{event.summary}</p>
        <span className="public-chip">{event.category} · evento fictício</span>
      </div>
    </article>
  );
}

export function AgentCard({ agent }: { agent: PublicAgent }) {
  return (
    <article className="public-card flex items-start gap-md p-lg">
      <span
        className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold/30 bg-gold/10 text-gold-light"
        aria-hidden="true"
      >
        <UserRound size={22} />
      </span>
      <div className="min-w-0 space-y-xs">
        <h3 className="font-headline text-headline-sm text-ivory">{agent.name}</h3>
        <p className="text-label-sm text-gold-light">{agent.occupation}</p>
        <p className="text-label-sm text-muted">{agent.area} · {agent.city}</p>
        <p className="text-label-sm text-ivory/70">{agent.bio}</p>
        <span className="public-chip">Perfil de demonstração</span>
      </div>
    </article>
  );
}

export function OpportunityCard({ opportunity }: { opportunity: PublicOpportunity }) {
  return (
    <article className="public-card space-y-sm p-lg">
      <div className="flex items-start justify-between gap-sm">
        <h3 className="font-headline text-headline-sm text-ivory">{opportunity.title}</h3>
        <Sparkles size={16} className="shrink-0 text-gold-light" aria-hidden="true" />
      </div>
      <p className="text-label-sm text-muted">{opportunity.organization}</p>
      <p className="text-label-sm text-ivory/70">{opportunity.summary}</p>
      <div className="flex flex-wrap gap-x-lg gap-y-xs text-[11px] text-ivory/80">
        <span className="inline-flex items-center gap-xs">
          <Clock3 size={12} aria-hidden="true" /> Até {opportunity.deadline}
        </span>
        <span className="inline-flex items-center gap-xs">
          <CalendarDays size={12} aria-hidden="true" /> {opportunity.area}
        </span>
      </div>
      <p className="text-[11px] font-semibold text-gold-light">{opportunity.value}</p>
    </article>
  );
}

export function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="inline-flex items-center gap-xs text-sm font-semibold text-gold-light hover:underline tap">
      {children}
    </Link>
  );
}

interface FilterSelectProps<T extends string> {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
}

export function FilterSelect<T extends string>({ label, value, options, onChange }: FilterSelectProps<T>) {
  return (
    <label className="public-card block space-y-xs p-md">
      <span className="text-[11px] font-semibold text-muted">{label}</span>
      <select className="public-input" value={value} onChange={(event) => onChange(event.target.value as T)}>
        {options.map((option) => (
          <option key={option} value={option} className="bg-midnight text-ivory">
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
