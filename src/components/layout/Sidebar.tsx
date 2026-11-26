import { NavLink } from 'react-router-dom';
import {
  Bot,
  BriefcaseBusiness,
  CalendarDays,
  KanbanSquare,
  LayoutDashboard,
  Radar,
  Route,
  Sparkles,
} from 'lucide-react';

const items = [
  { to: '/jornada', label: 'Jornada Cultural', icon: Route },
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/agenda', label: 'Agenda & Shows', icon: CalendarDays },
  { to: '/radar', label: 'Radar de Editais', icon: Radar },
  { to: '/inscricoes', label: 'Inscrições', icon: KanbanSquare },
  { to: '/portfolio', label: 'Portfólio', icon: BriefcaseBusiness },
];

export function Sidebar() {
  return (
    <aside className="desktop-only w-64 flex-shrink-0 glass-strong m-3 mr-0 flex flex-col p-4 gap-2" aria-label="Navegação principal">
      <div className="flex items-center gap-3 px-2 py-2">
        <div className="w-9 h-9 rounded-btn flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#C9A65B,#33D8EE)' }}>
          <Sparkles size={20} className="text-black" aria-hidden="true" />
        </div>
        <div>
          <div className="font-bold text-sm tracking-tight">CULTURALI</div>
          <div className="text-[10px] text-muted uppercase tracking-widest">Palco & Fomento</div>
        </div>
      </div>
      <nav className="flex flex-col gap-1 mt-4">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `tap flex items-center gap-3 px-3 py-2.5 rounded-btn text-sm ${
                isActive ? 'font-medium' : 'text-muted hover:text-white'
              }`
            }
            style={({ isActive }) => (isActive ? { background: 'rgba(201,166,91,.15)', color: '#C9A65B' } : undefined)}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto space-y-2">
        <div className="glass rounded-card p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(51,216,238,.2)' }}>
            <Bot size={16} style={{ color: '#33D8EE' }} aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold">Chiquitinho</div>
            <div className="text-[10px] text-muted">Agente cultural IA</div>
          </div>
          <span className="w-2 h-2 rounded-full" style={{ background: '#38DEB2' }} aria-label="disponível" />
        </div>
        <div className="text-[10px] text-muted text-center">Hermes Intelligence OS</div>
      </div>
    </aside>
  );
}
