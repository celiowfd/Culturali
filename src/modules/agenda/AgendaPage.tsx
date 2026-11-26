import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ArrowRight, ChevronLeft, ChevronRight, Filter, Pencil, Plus, Trash2, X } from 'lucide-react';
import { EVENT_CATEGORIES, useWorkspace } from '@/app/providers';
import type { CulturalEvent, EventCategory, EventStatus } from '@/app/providers';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Field } from '@/components/ui/Field';
import { media } from '@/lib/media';
import { eventSchema } from './schemas';
import type { EventFormValues } from './schemas';

type ViewMode = 'Mensal' | 'Semanal' | 'Lista';
type CategoryFilter = 'Todos' | EventCategory;
type Tone = 'gold' | 'mint' | 'cyan' | 'violet' | 'coral' | 'muted';

const statusTone: Record<EventStatus, Tone> = {
  Confirmado: 'mint',
  'Em negociação': 'coral',
  Realizado: 'gold',
  Cancelado: 'muted',
};

const nextStatus: Partial<Record<EventStatus, EventStatus>> = {
  'Em negociação': 'Confirmado',
  Confirmado: 'Realizado',
};

const categoryColor: Record<EventCategory, string> = {
  Show: '#C9A65B',
  Oficina: '#8B5CF6',
  Espetáculo: '#00FFFF',
  Reunião: '#10D9A3',
  'Prazo de Edital': '#FF6384',
};

const categoryImage: Record<EventCategory, string> = {
  Show: media.show,
  Oficina: media.workshop,
  Espetáculo: media.samba,
  Reunião: media.hero,
  'Prazo de Edital': media.artist,
};

const inputClass = 'w-full glass rounded-input px-4 py-3 text-sm outline-none';
const weekdays = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];

const defaultValues: EventFormValues = {
  title: '',
  date: '2026-11-28',
  time: '20:00',
  category: 'Show',
  location: '',
  status: 'Confirmado',
};

const initialChecklist = [
  'Som e rider técnico confirmados',
  'Iluminação cênica alinhada',
  'Camarim e transporte da equipe',
  'Contrato assinado anexado',
];

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function formatShortDate(date: string): { month: string; day: string } {
  const [year, month, day] = date.split('-').map(Number);
  const label = new Intl.DateTimeFormat('pt-BR', { month: 'short' })
    .format(new Date(year, month - 1, day))
    .replace('.', '');
  return { month: label.toUpperCase(), day: String(day) };
}

export function AgendaPage() {
  const { events, addEvent, updateEvent, updateEventStatus, removeEvent, addAchievement, notify } = useWorkspace();
  const [view, setView] = useState<ViewMode>('Mensal');
  const [category, setCategory] = useState<CategoryFilter>('Todos');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<CulturalEvent | null>(null);
  const [checklist, setChecklist] = useState(initialChecklist.map((label, index) => ({ label, done: index !== 2 })));

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EventFormValues>({ resolver: zodResolver(eventSchema), defaultValues });

  const calendarDate = selectedDate ?? '2026-11-28';
  const [year, month] = calendarDate.split('-').map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  const allDays = useMemo(() => Array.from({ length: daysInMonth }, (_, index) => index + 1), [daysInMonth]);
  const selectedDay = Number(calendarDate.slice(-2));
  const weekStart = Math.floor((selectedDay - 1) / 7) * 7 + 1;
  const days = view === 'Semanal' ? allDays.filter((day) => day >= weekStart && day <= weekStart + 6) : allDays;
  const monthLabel = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date(year, month - 1, 1));
  const monthPrefix = `${year}-${pad(month)}-`;

  const eventsOnDay = (day: number) =>
    events.filter((event) => event.date === `${monthPrefix}${pad(day)}` && (category === 'Todos' || event.category === category));

  const visibleEvents = useMemo(() => {
    let list = events;
    if (category !== 'Todos') list = list.filter((event) => event.category === category);
    if (selectedDate) {
      list = list.filter((event) => event.date === selectedDate);
    } else if (view === 'Semanal') {
      list = list.filter((event) => event.date.startsWith(monthPrefix) && days.includes(Number(event.date.slice(-2))));
    }
    return [...list].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  }, [category, days, events, monthPrefix, selectedDate, view]);

  const selectedEvent = events.find((event) => event.id === selectedEventId) ?? visibleEvents[0] ?? events[0];

  const openCreate = () => {
    setEditing(null);
    reset(defaultValues);
    setSheetOpen(true);
  };

  const openEdit = (event: CulturalEvent) => {
    setEditing(event);
    reset({
      title: event.title,
      date: event.date,
      time: event.time,
      category: event.category,
      location: event.location,
      status: event.status,
    });
    setSheetOpen(true);
  };

  const closeSheet = () => {
    setSheetOpen(false);
    setEditing(null);
    reset(defaultValues);
  };

  const onSubmit = (values: EventFormValues) => {
    if (editing) {
      updateEvent(editing.id, values);
      setSelectedEventId(editing.id);
    } else {
      addEvent(values);
    }
    setSelectedDate(values.date);
    closeSheet();
  };

  const clearFilters = () => {
    setCategory('Todos');
    setSelectedDate(null);
  };

  const completeEvent = (importEvidence: boolean) => {
    if (!selectedEvent) return;
    updateEventStatus(selectedEvent.id, 'Realizado');
    if (importEvidence) {
      addAchievement({
        title: selectedEvent.title,
        year: selectedEvent.date.slice(0, 4),
        place: selectedEvent.location,
        evidence: true,
      });
      notify('Evidência importada para o portfólio nesta sessão. Não houve publicação automática.');
    }
  };

  return (
    <div className="flex flex-col gap-lg">
      <header className="flex flex-wrap items-center justify-between gap-lg">
        <div>
          <h1 className="font-headline text-headline-lg text-ivory">Agenda &amp; Shows</h1>
          <p className="font-body text-body-md text-secondary-text">Organize suas apresentações e transforme experiências em trajetória.</p>
        </div>
        <div className="flex items-center gap-md">
          <button type="button" onClick={openCreate} className="tap inline-flex items-center gap-sm px-xl py-md rounded-pill gold-gradient font-label text-label-lg shadow-lg shrink-0">
            <Plus size={16} aria-hidden="true" /> Novo Evento
          </button>
          <img src={media.avatar} alt="João Silva" className="w-10 h-10 rounded-pill object-cover border border-gold/50 shrink-0" />
        </div>
      </header>

      <section className="flex flex-wrap items-center justify-between gap-md">
        <div className="inline-flex rounded-pill bg-deep-navy border border-ivory/15 p-xs">
          {(['Mensal', 'Semanal', 'Lista'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setView(mode)}
              className={`tap px-lg py-sm rounded-pill font-label text-label-md ${view === mode ? 'gold-gradient shadow-md' : 'text-secondary-text hover:text-ivory'}`}
            >
              {mode}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-sm">
          {(['Todos', ...EVENT_CATEGORIES] as CategoryFilter[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`tap px-md py-xs rounded-pill font-label text-label-md border ${
                category === item ? 'bg-gold/20 border-gold/50 text-gold-light' : 'bg-deep-navy border-ivory/15 text-secondary-text hover:text-ivory'
              }`}
            >
              {item}
            </button>
          ))}
          <div className="glass rounded-pill px-md py-xs flex items-center gap-xs text-xs text-muted">
            <Filter size={13} aria-hidden="true" />
            <input
              type="date"
              value={selectedDate ?? ''}
              onChange={(event) => setSelectedDate(event.target.value || null)}
              className="bg-transparent outline-none text-xs"
              aria-label="Filtrar por data"
              style={{ colorScheme: 'dark' }}
            />
          </div>
          {(selectedDate || category !== 'Todos') && (
            <button type="button" onClick={clearFilters} className="tap glass rounded-pill px-md py-xs flex items-center gap-xs text-xs text-muted">
              <X size={13} aria-hidden="true" /> Limpar
            </button>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-lg items-start">
        <div className="xl:col-span-7 flex flex-col gap-lg">
          {view !== 'Lista' && (
            <article className="rounded-lg bg-deep-navy border border-ivory/15 p-lg shadow-xl flex flex-col gap-md">
              <header className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-ivory capitalize">{monthLabel}</h2>
                <div className="flex items-center gap-sm">
                  <button
                    type="button"
                    aria-label="Mês anterior"
                    onClick={() => setSelectedDate(`${year}-${pad(month - 1 < 1 ? 12 : month - 1)}-01`)}
                    className="tap w-9 h-9 rounded-pill bg-dark-blue-surface border border-ivory/15 flex items-center justify-center text-ivory"
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Próximo mês"
                    onClick={() => setSelectedDate(`${year}-${pad(month + 1 > 12 ? 1 : month + 1)}-01`)}
                    className="tap w-9 h-9 rounded-pill bg-dark-blue-surface border border-ivory/15 flex items-center justify-center text-ivory"
                  >
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </header>
              <div className="grid grid-cols-7 gap-xs text-center font-label text-label-sm text-secondary-text">
                {weekdays.map((label) => <span key={label}>{label}</span>)}
              </div>
              <div className="grid grid-cols-7 gap-xs text-center font-body text-body-sm tabular-nums">
                {days.map((day) => {
                  const dayEvents = eventsOnDay(day);
                  const isSelected = selectedDate === `${monthPrefix}${pad(day)}`;
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSelectedDate(`${monthPrefix}${pad(day)}`)}
                      aria-label={`Filtrar dia ${day}`}
                      className={`tap py-sm rounded-sm font-label tabular-nums ${
                        isSelected ? 'gold-gradient' : dayEvents.length ? 'bg-dark-blue-surface border border-cyan/40 text-ivory' : 'text-secondary-text'
                      }`}
                    >
                      {day}
                      {dayEvents.length > 0 && <span className="block text-[8px] leading-none">{dayEvents.length} ev.</span>}
                    </button>
                  );
                })}
              </div>
            </article>
          )}

          <div className="flex flex-col gap-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-ivory">Atividades</h2>
              <span className="font-label text-label-sm text-secondary-text">{visibleEvents.length} atividade(s) no filtro</span>
            </div>
            {visibleEvents.map((event) => {
              const short = formatShortDate(event.date);
              const advancement = nextStatus[event.status];
              return (
                <article
                  key={event.id}
                  className={`rounded-lg backdrop-blur-xl border p-md flex flex-wrap sm:flex-nowrap items-center justify-between gap-md cursor-pointer ${
                    selectedEvent?.id === event.id ? 'bg-deep-navy/85 border-gold/40' : 'bg-deep-navy/85 border-ivory/15'
                  }`}
                  onClick={() => setSelectedEventId(event.id)}
                >
                  <div className="flex items-center gap-md">
                    <div className="w-20 h-14 rounded-sm overflow-hidden shrink-0">
                      <img src={categoryImage[event.category]} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-label text-label-sm uppercase" style={{ color: categoryColor[event.category] }}>
                        {event.category} · {short.month} {short.day} · {event.time}
                      </span>
                      <h3 className="font-title text-title-md text-ivory truncate">{event.title}</h3>
                      <p className="font-body text-body-sm text-secondary-text truncate">{event.location}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-sm shrink-0">
                    <StatusPill status={event.status} />
                    {advancement && (
                      <button
                        type="button"
                        onClick={(click) => {
                          click.stopPropagation();
                          updateEventStatus(event.id, advancement);
                        }}
                        className="tap px-md py-xs rounded-pill bg-cyan/10 border border-cyan/30 text-cyan font-label text-label-sm flex items-center gap-xs"
                      >
                        {advancement} <ArrowRight size={12} aria-hidden="true" />
                      </button>
                    )}
                    <button type="button" onClick={(click) => { click.stopPropagation(); openEdit(event); }} aria-label={`Editar ${event.title}`} className="tap w-8 h-8 rounded-pill glass flex items-center justify-center">
                      <Pencil size={14} aria-hidden="true" />
                    </button>
                    <button type="button" onClick={(click) => { click.stopPropagation(); removeEvent(event.id); }} aria-label={`Remover ${event.title}`} className="tap w-8 h-8 rounded-pill glass flex items-center justify-center">
                      <Trash2 size={14} className="text-coral" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
            {visibleEvents.length === 0 && (
              <p className="rounded-lg bg-deep-navy/85 border border-ivory/15 p-xl text-center font-body text-body-sm text-secondary-text">
                Nenhuma atividade para este filtro.
              </p>
            )}
          </div>
        </div>

        <aside className="xl:col-span-5 rounded-lg bg-deep-navy/85 backdrop-blur-xl border border-ivory/15 p-lg shadow-xl flex flex-col gap-lg">
          {selectedEvent ? (
            <>
              <div className="relative rounded-btn overflow-hidden">
                <img src={categoryImage[selectedEvent.category]} alt={`Capa do evento ${selectedEvent.title}`} className="w-full h-36 object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/90 to-midnight/40 p-md flex flex-col justify-end">
                  <span className="font-label text-label-sm text-gold-light uppercase">Evento selecionado</span>
                  <h2 className="font-headline text-headline-sm text-ivory">{selectedEvent.title}</h2>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-md text-body-sm">
                <div className="rounded-sm bg-dark-blue-surface p-md border border-ivory/10">
                  <span className="font-label text-label-sm text-secondary-text">Data e horário</span>
                  <div className="font-mono text-title-md text-gold-light tabular-nums mt-xs">
                    {formatShortDate(selectedEvent.date).day}/{formatShortDate(selectedEvent.date).month} · {selectedEvent.time}
                  </div>
                </div>
                <div className="rounded-sm bg-dark-blue-surface p-md border border-ivory/10">
                  <span className="font-label text-label-sm text-secondary-text">Local / contratante</span>
                  <div className="font-title text-body-md text-ivory mt-xs truncate">{selectedEvent.location}</div>
                </div>
              </div>

              <div className="flex flex-col gap-sm">
                <h3 className="font-title text-title-md text-ivory">Checklist de Produção</h3>
                {checklist.map((item, index) => (
                  <label key={item.label} className="flex items-center gap-sm font-body text-body-sm text-ivory cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() => setChecklist((current) => current.map((entry, position) => (position === index ? { ...entry, done: !entry.done } : entry)))}
                      className="accent-mint"
                    />
                    {item.label}
                  </label>
                ))}
              </div>

              <div className="rounded-btn bg-dark-blue-surface border border-gold/35 p-md flex flex-col gap-md">
                <div>
                  <h4 className="font-label text-label-lg text-ivory">Concluir Evento</h4>
                  <p className="font-body text-body-sm text-secondary-text mt-xs">
                    Este evento foi realizado. Deseja adicionar as fotos, vídeos e informações ao seu Portfólio Cultural? Importar evidências não publica automaticamente.
                  </p>
                </div>
                <div className="flex flex-col gap-sm">
                  <button type="button" onClick={() => completeEvent(true)} className="tap w-full py-sm px-md rounded-pill gold-gradient font-label text-label-md">
                    Concluir e adicionar ao portfólio
                  </button>
                  <button type="button" onClick={() => completeEvent(false)} className="tap w-full py-sm px-md rounded-pill bg-deep-navy border border-ivory/15 text-ivory font-label text-label-md">
                    Apenas concluir
                  </button>
                </div>
              </div>
            </>
          ) : (
            <p className="font-body text-body-sm text-secondary-text">Crie um evento para ver os detalhes de produção.</p>
          )}
        </aside>
      </section>

      <BottomSheet open={sheetOpen} title={editing ? 'Editar evento' : 'Novo evento'} onClose={closeSheet}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <Field label="Título" error={errors.title?.message}>
            <input {...register('title')} className={inputClass} placeholder="Ex.: Show na Praça Central" aria-label="Título do evento" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Data" error={errors.date?.message}>
              <input {...register('date')} type="date" className={inputClass} aria-label="Data do evento" style={{ colorScheme: 'dark' }} />
            </Field>
            <Field label="Horário" error={errors.time?.message}>
              <input {...register('time')} type="time" className={inputClass} aria-label="Horário do evento" style={{ colorScheme: 'dark' }} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Categoria" error={errors.category?.message}>
              <select {...register('category')} className={inputClass} aria-label="Categoria do evento" style={{ colorScheme: 'dark' }}>
                {EVENT_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </Field>
            <Field label="Status" error={errors.status?.message}>
              <select {...register('status')} className={inputClass} aria-label="Status do evento" style={{ colorScheme: 'dark' }}>
                {(['Confirmado', 'Em negociação', 'Realizado', 'Cancelado'] as const).map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Local" error={errors.location?.message}>
            <input {...register('location')} className={inputClass} placeholder="Cidade, espaço ou endereço" aria-label="Local do evento" />
          </Field>
          <button type="submit" className="tap w-full py-3 rounded-pill gold-gradient text-sm font-semibold">
            {editing ? 'Salvar alterações' : 'Criar evento nesta sessão'}
          </button>
        </form>
      </BottomSheet>
    </div>
  );
}

function StatusPill({ status }: { status: EventStatus }) {
  return <span className={`shrink-0 px-md py-xs rounded-pill font-label text-label-md ${statusTone[status]}`}>{status}</span>;
}
