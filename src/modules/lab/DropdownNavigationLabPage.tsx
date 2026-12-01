import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen,
  CalendarDays,
  FileText,
  Handshake,
  LayoutDashboard,
  Layers,
  Music,
  Newspaper,
  Radar,
  Sparkles,
  SquareKanban,
  Theater,
  Users,
} from 'lucide-react';
import { DropdownNavigation } from '@/components/ui/dropdown-navigation';
import type { NavItem } from '@/components/ui/dropdown-navigation';

const navItems: NavItem[] = [
  {
    id: 'plataforma',
    label: 'Plataforma',
    subMenus: [
      {
        title: 'Palco & Fomento',
        items: [
          { label: 'Dashboard', description: 'Panorama da jornada cultural', icon: LayoutDashboard },
          { label: 'Agenda & Shows', description: 'Eventos, ensaios e apresentações', icon: CalendarDays },
          { label: 'Radar de Editais', description: 'Oportunidades e prazos', icon: Radar },
        ],
      },
      {
        title: 'Produção',
        items: [
          { label: 'Inscrições', description: 'Candidaturas em andamento', icon: SquareKanban },
          { label: 'Portfólio', description: 'Acervo e evidências', icon: Layers },
        ],
      },
      {
        title: 'Inteligência',
        items: [
          { label: 'Chiquitinho', description: 'Atendimento cultural', icon: Sparkles },
        ],
      },
    ],
  },
  {
    id: 'solucoes',
    label: 'Soluções',
    subMenus: [
      {
        title: 'Para artistas',
        items: [
          { label: 'Carreira artística', description: 'Planeje a próxima temporada', icon: Music },
          { label: 'Editais e fomento', description: 'Encontre oportunidades', icon: Theater },
        ],
      },
      {
        title: 'Para produtores',
        items: [
          { label: 'Produção cultural', description: 'Organize equipes e cronogramas', icon: Handshake },
          { label: 'Gestão de projetos', description: 'Acompanhe entregas e metas', icon: Users },
        ],
      },
    ],
  },
  {
    id: 'recursos',
    label: 'Recursos',
    subMenus: [
      {
        title: 'Aprender',
        items: [
          { label: 'Guia do agente', description: 'Boas práticas culturais', icon: BookOpen },
          { label: 'Modelos', description: 'Documentos e planilhas', icon: FileText },
        ],
      },
      {
        title: 'Comunidade',
        items: [
          { label: 'Blog', description: 'Histórias e bastidores', icon: Newspaper },
          { label: 'Parcerias', description: 'Rede de colaboração', icon: Users },
        ],
      },
    ],
  },
  { id: 'ecossistema', label: 'Ecossistema' },
  { id: 'busca', label: 'Busca' },
];

const tabs = ['Visão geral', 'Integrações', 'Atividade', 'Domínios', 'Uso', 'IA', 'Configurações'] as const;

function TabsDemo() {
  const baseId = useId().replace(/[:]/g, '');
  const [active, setActive] = useState<string>(tabs[0]);
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-md">
      <ul className="flex flex-wrap items-center justify-center gap-1 rounded-pill border border-ivory/10 bg-midnight/40 p-1">
        {tabs.map((tab) => {
          const isActive = active === tab;
          return (
            <li key={tab}>
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => setActive(tab)}
                onMouseEnter={() => setHovered(tab)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(tab)}
                onBlur={() => setHovered(null)}
                className="relative rounded-pill px-4 py-2 font-body text-body-sm text-muted transition-colors hover:text-ivory"
              >
                {hovered === tab && (
                  <motion.span
                    aria-hidden="true"
                    layoutId={`${baseId}-tab-hover`}
                    className="absolute inset-0 rounded-pill bg-gold/10"
                    transition={{ duration: 0.2 }}
                  />
                )}
                <span className="relative z-10">{tab}</span>
                {isActive && (
                  <motion.span
                    aria-hidden="true"
                    layoutId={`${baseId}-tab-active`}
                    className="absolute inset-x-4 -bottom-px h-0.5 rounded-pill bg-gold"
                    transition={{ duration: 0.2 }}
                  />
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-center font-body text-body-sm text-secondary-text">
        Seção ativa: <strong className="text-ivory">{active}</strong>
      </p>
    </div>
  );
}

export function DropdownNavigationLabPage() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-md">
      <header className="glass flex flex-col gap-xs rounded-lg px-lg py-md">
        <p className="font-label text-label-sm uppercase tracking-[0.18em] text-gold-light">Laboratório de UI</p>
        <h1 className="font-headline text-headline-md text-ivory">Dropdown Navigation</h1>
        <p className="font-body text-body-sm text-secondary-text">
          Demonstração isolada do componente. Não persiste dados e não altera os fluxos operacionais.
        </p>
      </header>

      <section className="glass flex flex-col gap-md rounded-card p-lg">
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <div>
            <h2 className="font-title text-title-md text-ivory">Navegação em cascata</h2>
            <p className="font-body text-label-sm text-secondary-text">
              Abra com o mouse, clique ou use o teclado. Escape fecha o menu.
            </p>
          </div>
          <Link
            to="/app"
            className="tap rounded-pill border border-ivory/15 px-md py-xs font-label text-label-sm text-ivory hover:border-gold/50"
          >
            Voltar ao dashboard
          </Link>
        </div>

        <div className="rounded-lg border border-ivory/10 bg-midnight/40 p-md">
          <DropdownNavigation navItems={navItems} onSelect={(item) => setSelected(item.label)} />
        </div>

        <p aria-live="polite" className="font-body text-label-sm text-secondary-text">
          Última seleção: <strong className="text-ivory">{selected ?? 'nenhuma'}</strong>
        </p>
      </section>

      <section className="glass flex flex-col gap-md rounded-card p-lg">
        <div>
          <h2 className="font-title text-title-md text-ivory">Tabs animadas</h2>
          <p className="font-body text-label-sm text-secondary-text">
            Indicador deslizante com layout animation.
          </p>
        </div>
        <TabsDemo />
      </section>
    </div>
  );
}
