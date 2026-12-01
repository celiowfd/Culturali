import { Link } from 'react-router-dom';
import { CalendarDays, Folder, Globe, Home, Image, Layers, Music, Radar, Settings, Users } from 'lucide-react';
import { DockTabs, type DockItem } from '@/components/ui/dock-tabs';

const culturaliItems: DockItem[] = [
  { id: 'home', name: 'Início', icon: <Home />, color: 'bg-slate-700' },
  { id: 'agenda', name: 'Agenda', icon: <CalendarDays />, color: 'bg-red-500' },
  { id: 'radar', name: 'Radar', icon: <Radar />, color: 'bg-blue-600' },
  { id: 'portfolio', name: 'Portfólio', icon: <Layers />, color: 'bg-amber-500' },
  { id: 'acervo', name: 'Acervo', icon: <Image />, color: 'bg-emerald-600' },
  { id: 'rede', name: 'Rede', icon: <Users />, color: 'bg-cyan-600' },
  { id: 'musica', name: 'Música', icon: <Music />, color: 'bg-gradient-to-br from-pink-500 to-purple-600' },
  { id: 'projetos', name: 'Projetos', icon: <Folder />, color: 'bg-blue-500' },
  { id: 'site', name: 'Site', icon: <Globe />, color: 'bg-sky-500' },
  { id: 'config', name: 'Config', icon: <Settings />, color: 'bg-gray-600' },
];

export function DockTabsLabPage() {
  return (
    <div className="flex flex-col gap-md">
      <header className="glass flex flex-col gap-xs rounded-lg px-lg py-md">
        <p className="font-label text-label-sm uppercase tracking-[0.18em] text-gold-light">Laboratório de UI</p>
        <h1 className="font-headline text-headline-md text-ivory">Dock Tabs</h1>
        <p className="font-body text-body-sm text-secondary-text">
          Componente integrado em <code className="font-mono text-ivory/80">src/components/ui/dock-tabs.tsx</code>. Demonstração isolada, sem persistência.
        </p>
      </header>

      <section className="glass flex flex-col gap-md rounded-card p-lg">
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <div>
            <h2 className="font-title text-title-md text-ivory">Dock padrão</h2>
            <p className="font-body text-label-sm text-secondary-text">Passe o mouse para ampliar os ícones.</p>
          </div>
          <Link
            to="/app/lab/dropdown-navigation"
            className="tap rounded-pill border border-ivory/15 px-md py-xs font-label text-label-sm text-ivory hover:border-gold/50"
          >
            Ver dropdown lab
          </Link>
        </div>
        <div className="rounded-lg border border-ivory/10 bg-gradient-to-b from-slate-900/60 to-midnight/60 min-h-[240px] flex items-end pb-md overflow-x-auto">
          <DockTabs className="min-w-max px-md" />
        </div>
      </section>

      <section className="glass flex flex-col gap-md rounded-card p-lg">
        <div>
          <h2 className="font-title text-title-md text-ivory">Dock com itens Culturali</h2>
          <p className="font-body text-label-sm text-secondary-text">Exemplo com dados/ícones do domínio, passando a prop <code className="font-mono text-ivory/80">items</code>.</p>
        </div>
        <div className="rounded-lg border border-ivory/10 bg-gradient-to-b from-deep-navy/70 to-midnight/60 min-h-[240px] flex items-end pb-md overflow-x-auto">
          <DockTabs items={culturaliItems} className="min-w-max px-md" />
        </div>
      </section>
    </div>
  );
}
