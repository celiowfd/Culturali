import { Bell, Moon, Sun } from 'lucide-react';
import { useState } from 'react';

export function Topbar() {
  const [dark, setDark] = useState(true);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    document.documentElement.classList.toggle('light', !next);
  };

  return (
    <header className="glass-strong px-5 py-3 flex items-center justify-between rounded-card mb-3 pt-safe">
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-xs font-semibold tracking-widest uppercase text-muted hidden sm:inline">CULTURALI</span>
        <span className="text-muted hidden sm:inline">/</span>
        <span className="text-sm font-semibold truncate">Palco & Fomento</span>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={toggleTheme}
          className="tap w-9 h-9 rounded-full glass flex items-center justify-center"
          aria-label={dark ? 'Ativar tema claro' : 'Ativar tema escuro'}
        >
          {dark ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
        </button>
        <button type="button" className="tap w-9 h-9 rounded-full glass flex items-center justify-center relative" aria-label="Notificações">
          <Bell size={16} aria-hidden="true" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: '#FF778F' }} />
        </button>
        <div className="flex items-center gap-2 glass rounded-pill pl-1 pr-3 py-1">
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: 'linear-gradient(135deg,#C9A65B,#B792FF)' }}>
            J
          </div>
          <div className="hidden sm:block">
            <div className="text-xs font-semibold leading-tight">João</div>
            <div className="text-[10px] text-muted leading-tight">Agente Cultural</div>
          </div>
        </div>
      </div>
    </header>
  );
}
