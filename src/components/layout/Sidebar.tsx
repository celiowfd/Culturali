import { NavLink } from 'react-router-dom';
import {
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  FolderKanban,
  Home,
  Image,
  Infinity as InfinityIcon,
  Layers,
  Radar,
  SquareKanban,
  Users,
} from 'lucide-react';

const primaryItems = [
  { to: '/', label: 'Dashboard', icon: Home, end: true },
  { to: '/agenda', label: 'Agenda & Shows', icon: CalendarDays },
  { to: '/radar', label: 'Radar de Editais', icon: Radar },
  { to: '/inscricoes', label: 'Inscrições', icon: SquareKanban },
  { to: '/portfolio', label: 'Portfólio', icon: Layers },
];

const secondaryItems = [
  { label: 'Meus Projetos', icon: FolderKanban },
  { label: 'Acervo & Evidências', icon: Image },
  { label: 'Contatos & Parcerias', icon: Users },
  { label: 'Relatórios & Impacto', icon: ChartNoAxesColumnIncreasing },
];

function BrandMark() {
  return (
    <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 27V12l2-4 2 4v15M22 27V12l2-4 2 4v15M8 8V5.5M24 8V5.5M10 15h12M16 11v-3.5M14.5 9h3M10 27V17c2-2 4-2 6-3.5 2 1.5 4 1.5 6 3.5v10M4 27h24" />
      <circle cx="16" cy="18.5" r="1.5" />
      <path d="M14 27v-4a2 2 0 0 1 4 0v4" fill="currentColor" fillOpacity="0.25" />
    </svg>
  );
}

export function Sidebar() {
  return (
    <aside className="desktop-only w-56 shrink-0 glass-strong flex flex-col justify-between gap-lg p-md" aria-label="Navegação principal">
      <div className="flex flex-col gap-md">
        <div className="flex items-center gap-sm px-xs">
          <div className="w-9 h-9 rounded-full bg-surface border border-gold/60 flex items-center justify-center text-gold-light shrink-0">
            <BrandMark />
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-[15px] leading-none text-ivory">Culturali</div>
            <div className="font-body text-[10px] text-muted mt-1">Onde a cultura acontece.</div>
          </div>
        </div>

        <div className="rounded-lg bg-surface/80 border border-gold/30 p-md flex items-center gap-sm">
          <div className="w-8 h-8 rounded-sm bg-gold/15 border border-gold/40 flex items-center justify-center text-gold-light shrink-0">
            <BrandMark />
          </div>
          <div className="min-w-0">
            <div className="font-label text-xs font-semibold text-gold-light leading-tight">Palco &amp; Fomento</div>
            <div className="font-body text-[10px] text-muted leading-tight">Gestão cultural e editais</div>
          </div>
        </div>

        <nav className="flex flex-col gap-1" aria-label="Navegação primária">
          {primaryItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-sm px-md py-sm rounded-pill font-label text-xs transition-colors ${
                  isActive ? 'gold-gradient shadow-md' : 'text-muted hover:text-ivory hover:bg-surface/70'
                }`
              }
            >
              <Icon size={16} className="shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-ivory/10 my-xs" />

        <nav className="flex flex-col gap-1" aria-label="Navegação secundária">
          {secondaryItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              className="flex items-center gap-sm px-md py-xs rounded-sm text-muted hover:text-ivory hover:bg-surface/60 text-left"
            >
              <Icon size={15} className="shrink-0" aria-hidden="true" />
              <span className="font-body text-[11px]">{label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="flex flex-col gap-md">
        <div className="rounded-lg bg-surface border border-electric/35 p-sm flex flex-col gap-xs shadow-lg">
          <div className="flex items-center gap-sm">
            <InfinityIcon size={16} className="text-cyan shrink-0" aria-hidden="true" />
            <span className="font-label text-[11px] font-semibold text-ivory">Hermes Intelligence OS</span>
          </div>
          <p className="font-body text-[10px] text-muted">IA e automação cultural</p>
        </div>
        <div className="px-xs font-mono text-[10px] text-muted">v2.1.0 · CULTURALI</div>
      </div>
    </aside>
  );
}
