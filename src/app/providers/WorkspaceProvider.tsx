import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export const EVENT_CATEGORIES = ['Show', 'Oficina', 'Espetáculo', 'Reunião', 'Prazo de Edital'] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export const EVENT_STATUSES = ['Confirmado', 'Em negociação', 'Realizado', 'Cancelado'] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

export interface CulturalEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  category: EventCategory;
  location: string;
  status: EventStatus;
}

export interface Opportunity {
  id: string;
  title: string;
  org: string;
  value: string;
  deadlineDays: number;
  area: string;
  scope: string;
  fit: number;
}

export const APPLICATION_STAGES = ['triagem', 'elaboracao', 'inscritos', 'aprovados'] as const;
export type ApplicationStage = (typeof APPLICATION_STAGES)[number];

export interface Application {
  id: string;
  title: string;
  stage: ApplicationStage;
  opportunityId?: string;
  fit?: number;
  note?: string;
}

export interface Achievement {
  id: string;
  title: string;
  year: string;
  place: string;
  evidence: boolean;
}

export interface VideoLink {
  id: string;
  title: string;
  url: string;
}

export const PORTFOLIO_TEMPLATES = ['Minimalista', 'Editorial Cultural', 'Vibrante / Musical'] as const;
export type PortfolioTemplate = (typeof PORTFOLIO_TEMPLATES)[number];

type EventInput = Omit<CulturalEvent, 'id'>;
type ApplicationInput = Omit<Application, 'id'>;
type AchievementInput = Omit<Achievement, 'id'>;
type VideoInput = Omit<VideoLink, 'id'>;

interface WorkspaceContextValue {
  events: CulturalEvent[];
  opportunities: Opportunity[];
  savedOpportunityIds: string[];
  applications: Application[];
  achievements: Achievement[];
  videos: VideoLink[];
  template: PortfolioTemplate;
  toast: string | null;
  addEvent: (input: EventInput) => void;
  updateEvent: (id: string, input: EventInput) => void;
  updateEventStatus: (id: string, status: EventStatus) => void;
  removeEvent: (id: string) => void;
  toggleSaved: (opportunity: Opportunity) => void;
  addApplication: (input: ApplicationInput) => void;
  moveApplication: (id: string, stage: ApplicationStage) => void;
  removeApplication: (id: string) => void;
  addAchievement: (input: AchievementInput) => void;
  addVideo: (input: VideoInput) => void;
  selectTemplate: (template: PortfolioTemplate) => void;
  notify: (message: string) => void;
  dismissToast: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

const initialEvents: CulturalEvent[] = [
  {
    id: 'evt-1',
    title: 'Show — Praça Central',
    date: '2026-11-28',
    time: '20:00',
    category: 'Show',
    location: 'São Paulo, SP',
    status: 'Confirmado',
  },
  {
    id: 'evt-2',
    title: 'Oficina de Percussão',
    date: '2026-12-05',
    time: '14:00',
    category: 'Oficina',
    location: 'Centro Cultural, BH',
    status: 'Em negociação',
  },
  {
    id: 'evt-3',
    title: 'Reunião de produção',
    date: '2026-11-30',
    time: '18:30',
    category: 'Reunião',
    location: 'Online',
    status: 'Confirmado',
  },
  {
    id: 'evt-4',
    title: 'Ensaio geral',
    date: '2026-11-26',
    time: '19:00',
    category: 'Espetáculo',
    location: 'Teatro Municipal',
    status: 'Realizado',
  },
];

const initialOpportunities: Opportunity[] = [
  {
    id: 'opp-1',
    title: 'PNAB 2026 — Fomento à Música Brasileira',
    org: 'Ministério da Cultura (Exemplo de Demonstração)',
    value: 'Até R$ 80.000,00',
    deadlineDays: 3,
    area: 'Música',
    scope: 'Nacional',
    fit: 86,
  },
  {
    id: 'opp-2',
    title: 'Edital de Circulação Artística — Minas Gerais',
    org: 'Sec. Estadual de Cultura — MG (Exemplo de Demonstração)',
    value: 'Até R$ 45.000,00',
    deadlineDays: 6,
    area: 'Multilinguagem',
    scope: 'Estadual (MG)',
    fit: 78,
  },
  {
    id: 'opp-3',
    title: 'Fundo Municipal de Cultura — Oficinas Populares',
    org: 'Prefeitura de Oliveira/MG (Exemplo de Demonstração)',
    value: 'Até R$ 18.000,00',
    deadlineDays: 22,
    area: 'Patrimônio',
    scope: 'Municipal',
    fit: 71,
  },
];

const initialApplications: Application[] = [
  { id: 'app-1', title: 'PNAB 2026 — Fomento à Música', stage: 'triagem', opportunityId: 'opp-1', fit: 86 },
  { id: 'app-2', title: 'Circulação Artística — MG', stage: 'elaboracao', opportunityId: 'opp-2', fit: 78 },
  { id: 'app-3', title: 'Oficinas Populares — Oliveira', stage: 'inscritos', opportunityId: 'opp-3', fit: 71 },
  { id: 'app-4', title: 'Edital Patrimônio 2026', stage: 'triagem' },
  { id: 'app-5', title: 'Fomento Cultural 2025', stage: 'aprovados' },
];

const initialAchievements: Achievement[] = [
  { id: 'ach-1', title: 'Show — Praça Central', year: '2026', place: 'São Paulo, SP', evidence: true },
  { id: 'ach-2', title: 'Oficina de Percussão', year: '2026', place: 'Belo Horizonte, MG', evidence: true },
  { id: 'ach-3', title: 'Festival Cultura Viva', year: '2025', place: 'Oliveira, MG', evidence: true },
];

function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<CulturalEvent[]>(initialEvents);
  const [savedOpportunityIds, setSavedOpportunityIds] = useState<string[]>(['opp-1', 'opp-2']);
  const [applications, setApplications] = useState<Application[]>(initialApplications);
  const [achievements, setAchievements] = useState<Achievement[]>(initialAchievements);
  const [videos, setVideos] = useState<VideoLink[]>([]);
  const [template, setTemplate] = useState<PortfolioTemplate>('Editorial Cultural');
  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((message: string) => setToast(message), []);
  const dismissToast = useCallback(() => setToast(null), []);

  const addEvent = useCallback(
    (input: EventInput) => {
      setEvents((current) => [...current, { ...input, id: createId('evt') }]);
      notify('Evento criado nesta sessão.');
    },
    [notify],
  );

  const updateEvent = useCallback(
    (id: string, input: EventInput) => {
      setEvents((current) => current.map((event) => (event.id === id ? { ...input, id } : event)));
      notify('Evento atualizado nesta sessão.');
    },
    [notify],
  );

  const updateEventStatus = useCallback(
    (id: string, status: EventStatus) => {
      setEvents((current) => current.map((event) => (event.id === id ? { ...event, status } : event)));
      notify(`Status alterado para ${status}.`);
    },
    [notify],
  );

  const removeEvent = useCallback(
    (id: string) => {
      setEvents((current) => current.filter((event) => event.id !== id));
      notify('Evento removido nesta sessão.');
    },
    [notify],
  );

  const addApplication = useCallback(
    (input: ApplicationInput) => {
      setApplications((current) => [...current, { ...input, id: createId('app') }]);
      notify('Oportunidade adicionada ao funil.');
    },
    [notify],
  );

  const toggleSaved = useCallback(
    (opportunity: Opportunity) => {
      const alreadySaved = savedOpportunityIds.includes(opportunity.id);
      if (alreadySaved) {
        setSavedOpportunityIds((current) => current.filter((id) => id !== opportunity.id));
        setApplications((current) => current.filter((item) => item.opportunityId !== opportunity.id));
        notify('Edital removido do funil.');
        return;
      }
      setSavedOpportunityIds((current) => [...current, opportunity.id]);
      setApplications((current) =>
        current.some((item) => item.opportunityId === opportunity.id)
          ? current
          : [
              ...current,
              {
                id: createId('app'),
                title: opportunity.title,
                stage: 'triagem',
                opportunityId: opportunity.id,
                fit: opportunity.fit,
              },
            ],
      );
      notify('Edital salvo no funil.');
    },
    [notify, savedOpportunityIds],
  );

  const moveApplication = useCallback(
    (id: string, stage: ApplicationStage) => {
      setApplications((current) => current.map((item) => (item.id === id ? { ...item, stage } : item)));
      notify('Etapa atualizada no funil.');
    },
    [notify],
  );

  const removeApplication = useCallback(
    (id: string) => {
      setApplications((current) => current.filter((item) => item.id !== id));
      const removed = applications.find((item) => item.id === id);
      if (removed?.opportunityId) {
        setSavedOpportunityIds((current) => current.filter((savedId) => savedId !== removed.opportunityId));
      }
      notify('Candidatura removida do funil.');
    },
    [applications, notify],
  );

  const addAchievement = useCallback(
    (input: AchievementInput) => {
      setAchievements((current) => [{ ...input, id: createId('ach') }, ...current]);
      notify('Realização adicionada ao portfólio.');
    },
    [notify],
  );

  const addVideo = useCallback(
    (input: VideoInput) => {
      setVideos((current) => [...current, { ...input, id: createId('vid') }]);
      notify('Vídeo adicionado ao portfólio.');
    },
    [notify],
  );

  const selectTemplate = useCallback(
    (nextTemplate: PortfolioTemplate) => {
      setTemplate(nextTemplate);
      notify(`Template ${nextTemplate} selecionado.`);
    },
    [notify],
  );

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      events,
      opportunities: initialOpportunities,
      savedOpportunityIds,
      applications,
      achievements,
      videos,
      template,
      toast,
      addEvent,
      updateEvent,
      updateEventStatus,
      removeEvent,
      toggleSaved,
      addApplication,
      moveApplication,
      removeApplication,
      addAchievement,
      addVideo,
      selectTemplate,
      notify,
      dismissToast,
    }),
    [
      achievements,
      addAchievement,
      addApplication,
      addEvent,
      addVideo,
      applications,
      dismissToast,
      events,
      moveApplication,
      notify,
      removeApplication,
      removeEvent,
      savedOpportunityIds,
      selectTemplate,
      template,
      toast,
      toggleSaved,
      updateEvent,
      updateEventStatus,
      videos,
    ],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace deve ser usado dentro de WorkspaceProvider.');
  }
  return context;
}
