import { NavLink } from 'react-router-dom';
import { BriefcaseBusiness, CalendarDays, KanbanSquare, LayoutDashboard, Radar, Route } from 'lucide-react';

const items = [
  { to: '/app/jornada', label: 'Jornada', icon: Route },
  { to: '/app', label: 'Painel', icon: LayoutDashboard, end: true },
  { to: '/app/agenda', label: 'Agenda', icon: CalendarDays },
  { to: '/app/radar', label: 'Radar', icon: Radar },
  { to: '/app/inscricoes', label: 'Inscrições', icon: KanbanSquare },
  { to: '/app/portfolio', label: 'Portfólio', icon: BriefcaseBusiness },
];

export function MobileTabBar() {
  return (
    <nav className="mobile-only fixed bottom-0 left-0 right-0 z-50 px-4 pb-safe pointer-events-none" aria-label="Navegação mobile">
      <div className="glass-pill mx-auto mb-3 px-2 py-2 flex items-center justify-between max-w-md pointer-events-auto" style={{ borderRadius: 28 }}>
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className="tap flex-1 flex flex-col items-center gap-0.5 py-1.5"
            style={({ isActive }) => ({ color: isActive ? '#C9A65B' : '#9AADC0' })}
          >
            <Icon size={20} aria-hidden="true" />
            <span className="text-[9px] font-medium">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
