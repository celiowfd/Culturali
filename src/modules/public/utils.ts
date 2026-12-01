import type { PublicAgent, PublicCategory, PublicCity, PublicEvent, PublicOpportunity } from './data';

export interface PublicFilters {
  city: PublicCity | 'Todas';
  category: PublicCategory | 'Todas';
  query: string;
}

export interface CalendarCell {
  iso: string;
  day: number;
  inMonth: boolean;
}

const MONTHS_SHORT = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim();
}

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatEventDate(date: string, time: string): string {
  const [, month, day] = date.split('-');
  return `${day} ${MONTHS_SHORT[Number(month) - 1]} · ${time}`;
}

export function formatFullDate(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${iso}T12:00:00`));
}

export function formatMonthYear(year: number, month: number): string {
  const label = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(
    new Date(year, month, 1),
  );
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** Calendário de 42 células começando na segunda-feira, estável para qualquer mês. */
export function getCalendarCells(year: number, month: number): CalendarCell[] {
  const first = new Date(year, month, 1);
  const mondayOffset = (first.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - mondayOffset);

  return Array.from({ length: 42 }, (_, index) => {
    const current = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
    return {
      iso: toIsoDate(current),
      day: current.getDate(),
      inMonth: current.getMonth() === month && current.getFullYear() === year,
    };
  });
}

export function filterEvents(events: PublicEvent[], filters: PublicFilters): PublicEvent[] {
  const term = normalizeText(filters.query);
  return events.filter((event) => {
    const cityOk = filters.city === 'Todas' || event.city === filters.city;
    const categoryOk = filters.category === 'Todas' || event.category === filters.category;
    const queryOk =
      !term ||
      normalizeText(`${event.title} ${event.summary} ${event.venue} ${event.city} ${event.category}`).includes(term);
    return cityOk && categoryOk && queryOk;
  });
}

export function filterAgents(agents: PublicAgent[], filters: PublicFilters): PublicAgent[] {
  const term = normalizeText(filters.query);
  return agents.filter((agent) => {
    const cityOk = filters.city === 'Todas' || agent.city === filters.city;
    const categoryOk = filters.category === 'Todas' || agent.area === filters.category;
    const queryOk =
      !term ||
      normalizeText(`${agent.name} ${agent.occupation} ${agent.area} ${agent.bio} ${agent.territory}`).includes(term);
    return cityOk && categoryOk && queryOk;
  });
}

export function filterOpportunities(
  opportunities: PublicOpportunity[],
  filters: PublicFilters,
): PublicOpportunity[] {
  const term = normalizeText(filters.query);
  return opportunities.filter((opportunity) => {
    const cityOk =
      filters.city === 'Todas' || opportunity.city === 'Todas' || opportunity.city === filters.city;
    const categoryOk =
      filters.category === 'Todas' || opportunity.area === filters.category;
    const queryOk =
      !term ||
      normalizeText(
        `${opportunity.title} ${opportunity.organization} ${opportunity.summary} ${opportunity.area}`,
      ).includes(term);
    return cityOk && categoryOk && queryOk;
  });
}
