import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  CalendarDays,
  Home,
  Info,
  Menu,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { PublicBrandMark } from './components';

const navItems = [
  { to: '/', label: 'Início', icon: Home, end: true },
  { to: '/sobre', label: 'Sobre', icon: Info, end: false },
  { to: '/agentes', label: 'Agentes', icon: Users, end: false },
  { to: '/agenda', label: 'Agenda', icon: CalendarDays, end: false },
  { to: '/oportunidades', label: 'Oportunidades', icon: Search, end: false },
  { to: '/guia', label: 'Guia Cultural', icon: Users, end: false },
] as const;

const mobileItems = [
  { to: '/', label: 'Início', icon: Home, end: true },
  { to: '/agenda', label: 'Agenda', icon: CalendarDays, end: false },
  { to: '/agentes', label: 'Agentes', icon: Users, end: false },
  { to: '/busca', label: 'Buscar', icon: Search, end: false },
  { to: '/cadastro', label: 'Perfil', icon: UserPlus, end: false },
] as const;

const allNavItems = [
  ...navItems,
  { to: '/como-funciona', label: 'Como funciona', icon: Info, end: false },
  { to: '/projetos', label: 'Projetos', icon: Info, end: false },
  { to: '/territorios', label: 'Territórios', icon: Info, end: false },
  { to: '/blog', label: 'Blog', icon: Info, end: false },
  { to: '/busca', label: 'Busca cultural', icon: Search, end: false },
  { to: '/contato', label: 'Contato', icon: Info, end: false },
] as const;

const pageTitles: Record<string, string> = {
  '/': 'Culturali — Onde a cultura acontece',
  '/sobre': 'Sobre o Culturali — Culturali',
  '/como-funciona': 'Como funciona — Culturali',
  '/agentes': 'Agentes Culturais — Culturali',
  '/projetos': 'Projetos Culturais — Culturali',
  '/territorios': 'Territórios Culturais — Culturali',
  '/guia': 'Guia Cultural — Culturali',
  '/agenda': 'Agenda Cultural — Culturali',
  '/oportunidades': 'Oportunidades — Culturali',
  '/busca': 'Busca Cultural — Culturali',
  '/blog': 'Blog — Culturali',
  '/contato': 'Contato — Culturali',
  '/login': 'Entrar — Culturali',
  '/cadastro': 'Criar perfil cultural — Culturali',
  '/privacidade': 'Privacidade — Culturali',
  '/termos': 'Termos de uso — Culturali',
  '/lgpd': 'LGPD — Culturali',
};

export function PublicShell() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = pageTitles[pathname] ?? 'Culturali — Onde a cultura acontece';
    setMenuOpen(false);
    if (typeof scrollRef.current?.scrollTo === 'function') {
      scrollRef.current.scrollTo({ top: 0 });
    }
  }, [pathname]);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-pill px-sm py-xs text-xs font-semibold transition-colors ${
      isActive ? 'bg-gold/15 text-gold-light' : 'text-ivory/75 hover:text-ivory'
    }`;

  return (
    <>
      <div className="mesh-bg" aria-hidden="true" />
      <div className="relative z-10 flex h-full flex-col">
        <header className="shrink-0 border-b border-ivory/10 bg-midnight/90 backdrop-blur-xl">
          <div className="public-wrap flex h-16 items-center justify-between gap-lg">
            <Link to="/" className="flex items-center gap-sm tap" aria-label="Culturali — início">
              <PublicBrandMark />
              <span>
                <span className="block font-editorial text-lg leading-none text-ivory">
                  Cultur<em className="not-italic text-gold-light">ali</em>
                </span>
                <span className="block text-[10px] tracking-wide text-muted">Onde a cultura acontece.</span>
              </span>
            </Link>

            <nav className="hidden items-center gap-md xl:flex" aria-label="Menu principal">
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="hidden items-center gap-sm lg:flex">
              <Link to="/login" className="public-btn">Entrar</Link>
              <Link to="/cadastro" className="public-btn public-btn-gold">Criar perfil ↗</Link>
            </div>

            <button
              type="button"
              className="rounded-btn border border-ivory/15 p-sm text-ivory xl:hidden"
              aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-controls="menu-publico"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>

          {menuOpen ? (
            <nav id="menu-publico" className="border-t border-ivory/10 bg-midnight/95 px-5 py-md xl:hidden" aria-label="Menu móvel">
              <div className="mx-auto grid w-full max-w-[1180px] grid-cols-2 gap-xs">
                {allNavItems.map((item) => (
                  <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
                    {item.label}
                  </NavLink>
                ))}
                <Link to="/login" className="public-btn justify-start">Entrar</Link>
                <Link to="/cadastro" className="public-btn public-btn-gold justify-start">Criar perfil</Link>
                <Link to="/app" className="public-btn justify-start">Área do agente (demo)</Link>
              </div>
            </nav>
          ) : null}
        </header>

        <div className="border-b border-gold/20 bg-gold/5">
          <div className="public-wrap flex items-center gap-xs py-2 text-[11px] text-gold-light">
            <Info size={13} className="shrink-0" aria-hidden="true" />
            Website público demonstrativo — dados fictícios, sem Firebase, PostgreSQL, envio de e-mail ou indexação.
          </div>
        </div>

        <div ref={scrollRef} className="no-scrollbar flex-1 overflow-y-auto pb-24 lg:pb-0">
          <main>
            <Outlet />
          </main>
          <footer className="mt-10 border-t border-ivory/10 bg-deep-navy/70">
            <div className="public-wrap grid gap-xl py-14 md:grid-cols-4">
              <div className="space-y-sm">
                <div className="flex items-center gap-sm">
                  <PublicBrandMark size={36} />
                  <span className="font-editorial text-lg text-ivory">Culturali</span>
                </div>
                <p className="text-label-sm text-muted">
                  Conectando pessoas, territórios, oportunidades e impacto. Tecnologia a serviço da cultura.
                </p>
                <p className="text-[10px] text-gold-light">
                  Símbolo patrimonial de referência, provisório até o master vetorial oficial (ADR-0010).
                </p>
              </div>
              <div className="space-y-xs">
                <h2 className="text-[12px] font-semibold uppercase tracking-widest text-gold-light">Plataforma</h2>
                <Link to="/sobre" className="block text-label-sm text-ivory/75 hover:text-ivory">Sobre</Link>
                <Link to="/como-funciona" className="block text-label-sm text-ivory/75 hover:text-ivory">Como funciona</Link>
                <Link to="/agentes" className="block text-label-sm text-ivory/75 hover:text-ivory">Agentes culturais</Link>
                <Link to="/projetos" className="block text-label-sm text-ivory/75 hover:text-ivory">Projetos</Link>
                <Link to="/territorios" className="block text-label-sm text-ivory/75 hover:text-ivory">Territórios</Link>
                <Link to="/guia" className="block text-label-sm text-ivory/75 hover:text-ivory">Guia Cultural</Link>
              </div>
              <div className="space-y-xs">
                <h2 className="text-[12px] font-semibold uppercase tracking-widest text-gold-light">Descobrir</h2>
                <Link to="/agenda" className="block text-label-sm text-ivory/75 hover:text-ivory">Agenda cultural</Link>
                <Link to="/oportunidades" className="block text-label-sm text-ivory/75 hover:text-ivory">Oportunidades</Link>
                <Link to="/busca" className="block text-label-sm text-ivory/75 hover:text-ivory">Busca cultural</Link>
                <Link to="/blog" className="block text-label-sm text-ivory/75 hover:text-ivory">Blog</Link>
                <Link to="/contato" className="block text-label-sm text-ivory/75 hover:text-ivory">Contato</Link>
                <Link to="/app" className="block text-label-sm text-ivory/75 hover:text-ivory">Palco & Fomento (demo)</Link>
              </div>
              <div className="space-y-xs">
                <h2 className="text-[12px] font-semibold uppercase tracking-widest text-gold-light">Governança</h2>
                <Link to="/cadastro" className="block text-label-sm text-ivory/75 hover:text-ivory">Criar perfil cultural</Link>
                <Link to="/login" className="block text-label-sm text-ivory/75 hover:text-ivory">Entrar</Link>
                <Link to="/privacidade" className="block text-label-sm text-ivory/75 hover:text-ivory">Privacidade</Link>
                <Link to="/termos" className="block text-label-sm text-ivory/75 hover:text-ivory">Termos de uso</Link>
                <Link to="/lgpd" className="block text-label-sm text-ivory/75 hover:text-ivory">LGPD</Link>
                <DemoFooterNote />
              </div>
            </div>
            <div className="public-wrap flex flex-col gap-xs border-t border-ivory/10 py-md text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between">
              <span>© 2026 Culturali · Onde a cultura acontece.</span>
              <span>Oliveira · Minas Gerais · Brasil</span>
            </div>
          </footer>
        </div>

        <nav className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-ivory/10 bg-midnight/95 backdrop-blur-xl lg:hidden" aria-label="Navegação inferior">
          <div className="grid grid-cols-5">
            {mobileItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex flex-col items-center gap-1 py-2 text-[10px] font-semibold ${
                      isActive ? 'text-gold-light' : 'text-muted'
                    }`
                  }
                >
                  <Icon size={18} aria-hidden="true" />
                  {item.label}
                </NavLink>
              );
            })}
          </div>
        </nav>
      </div>
    </>
  );
}

function DemoFooterNote() {
  return (
    <p className="pt-sm text-[10px] text-gold-light">
      Protótipo não indexado. Nenhum dado é enviado a servidor; a sessão demonstrativa fica apenas neste navegador.
    </p>
  );
}
