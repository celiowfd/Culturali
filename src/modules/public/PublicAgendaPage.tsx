import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, MapPin } from 'lucide-react';
import { DemoNotice, Eyebrow, EventCard, FilterSelect, PublicSection } from './components';
import {
  PUBLIC_CATEGORIES,
  PUBLIC_CITIES,
  PUBLIC_EVENTS,
  type PublicCategory,
  type PublicCity,
} from './data';
import {
  filterEvents,
  formatFullDate,
  formatMonthYear,
  getCalendarCells,
  type PublicFilters,
} from './utils';

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

export function PublicAgendaPage() {
  const [month, setMonth] = useState({ year: 2026, month: 10 });
  const [city, setCity] = useState<PublicCity>('Todas');
  const [category, setCategory] = useState<PublicCategory>('Todas');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const filters: PublicFilters = { city, category, query: '' };
  const filteredEvents = useMemo(() => filterEvents(PUBLIC_EVENTS, filters), [city, category]);
  const cells = useMemo(() => getCalendarCells(month.year, month.month), [month]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, typeof filteredEvents>();
    filteredEvents.forEach((event) => {
      const list = map.get(event.date) ?? [];
      list.push(event);
      map.set(event.date, list);
    });
    return map;
  }, [filteredEvents]);

  const monthPrefix = `${month.year}-${String(month.month + 1).padStart(2, '0')}-`;
  const monthEvents = filteredEvents.filter((event) => event.date.startsWith(monthPrefix));
  const selectedEvents = selectedDate ? (eventsByDate.get(selectedDate) ?? []) : [];

  function shiftMonth(delta: number) {
    const next = new Date(month.year, month.month + delta, 1);
    setMonth({ year: next.getFullYear(), month: next.getMonth() });
    setSelectedDate(null);
  }

  return (
    <>
      <section className="border-b border-ivory/10 bg-deep-navy/60">
        <div className="public-wrap space-y-md py-14">
          <Eyebrow>Cultura em movimento</Eyebrow>
          <h1 className="public-title">Agenda Cultural</h1>
          <p className="max-w-2xl text-body-md text-ivory/75">
            Navegue por mês, cidade e categoria para descobrir encontros, apresentações e oficinas.
            Todos os eventos desta página são fictícios.
          </p>
          <DemoNotice />
        </div>
      </section>

      <PublicSection>
        <div className="grid gap-md sm:grid-cols-2 lg:grid-cols-3">
          <FilterSelect label="Cidade" value={city} onChange={setCity} options={PUBLIC_CITIES} />
          <FilterSelect label="Categoria" value={category} onChange={setCategory} options={PUBLIC_CATEGORIES} />
          <div className="public-card flex items-end p-md">
            <p className="text-label-sm text-muted">
              {filteredEvents.length} {filteredEvents.length === 1 ? 'evento disponível' : 'eventos disponíveis'} no filtro atual.
            </p>
          </div>
        </div>

        <div className="public-card mt-xl overflow-hidden">
          <div className="flex items-center justify-between gap-sm border-b border-ivory/10 p-md">
            <button type="button" className="public-btn px-sm py-xs" onClick={() => shiftMonth(-1)} aria-label="Mês anterior">
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <h2 className="flex items-center gap-xs font-headline text-headline-sm capitalize text-ivory">
              <CalendarDays size={16} className="text-gold-light" aria-hidden="true" />
              {formatMonthYear(month.year, month.month)}
            </h2>
            <button type="button" className="public-btn px-sm py-xs" onClick={() => shiftMonth(1)} aria-label="Próximo mês">
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-px bg-ivory/10">
            {WEEKDAYS.map((day) => (
              <div key={day} className="bg-deep-navy/90 py-sm text-center text-[10px] font-semibold text-muted">
                {day}
              </div>
            ))}
            {cells.map((cell) => {
              const dayEvents = eventsByDate.get(cell.iso) ?? [];
              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={!cell.inMonth && dayEvents.length === 0}
                  onClick={() => setSelectedDate(cell.iso)}
                  aria-label={`${formatFullDate(cell.iso)}, ${dayEvents.length} ${dayEvents.length === 1 ? 'evento' : 'eventos'}`}
                  className={`min-h-[84px] bg-deep-navy/80 p-xs text-left transition-colors hover:bg-gold/5 disabled:opacity-35 ${
                    selectedDate === cell.iso ? 'ring-1 ring-inset ring-gold/70' : ''
                  } ${!cell.inMonth ? 'text-muted' : 'text-ivory'}`}
                >
                  <span className="text-[11px] font-semibold">{cell.day}</span>
                  <span className="mt-xs block space-y-0.5">
                    {dayEvents.slice(0, 2).map((event) => (
                      <span key={event.id} className="block truncate rounded bg-gold/10 px-1 py-0.5 text-[9px] text-gold-light">
                        {event.title}
                      </span>
                    ))}
                    {dayEvents.length > 2 ? (
                      <span className="block px-1 text-[9px] text-muted">+{dayEvents.length - 2}</span>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {selectedDate ? (
          <div className="public-card mt-lg p-lg" aria-live="polite">
            <h3 className="font-headline text-headline-sm capitalize text-ivory">
              {formatFullDate(selectedDate)}
            </h3>
            {selectedEvents.length === 0 ? (
              <p className="mt-sm text-label-sm text-muted">Nenhum evento nesta data.</p>
            ) : (
              <div className="mt-md grid gap-sm">
                {selectedEvents.map((event) => (
                  <div key={event.id} className="flex flex-col gap-xs rounded-btn border border-ivory/10 bg-midnight/40 p-md sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-label-md font-semibold text-ivory">{event.title}</p>
                      <p className="flex flex-wrap gap-x-md gap-y-xs text-[11px] text-muted">
                        <span className="inline-flex items-center gap-xs"><Clock3 size={12} aria-hidden="true" /> {event.time}</span>
                        <span className="inline-flex items-center gap-xs"><MapPin size={12} aria-hidden="true" /> {event.venue} · {event.city}</span>
                      </p>
                    </div>
                    <span className="public-chip self-start">{event.category}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}

        <div className="mt-2xl">
          <Eyebrow>Eventos do mês</Eyebrow>
          {monthEvents.length === 0 ? (
            <div className="public-card mt-md p-xl text-center">
              <p className="text-label-md text-ivory">Nenhum evento neste mês com os filtros atuais.</p>
              <p className="mt-xs text-label-sm text-muted">Tente outra cidade, categoria ou navegue para outro mês.</p>
            </div>
          ) : (
            <div className="mt-md grid gap-md md:grid-cols-2 lg:grid-cols-3">
              {monthEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>

        <div className="mt-xl flex flex-wrap items-center gap-sm">
          <Link to="/cadastro" className="public-btn public-btn-gold">
            Criar perfil para receber alertas
          </Link>
          <Link to="/busca" className="public-btn">
            Buscar oportunidades
          </Link>
        </div>
      </PublicSection>
    </>
  );
}

