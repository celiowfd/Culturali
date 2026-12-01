import { Bell, LogOut, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDemoAuth } from '@/app/demo-auth';

export function Topbar() {
  const [dark, setDark] = useState(true);
  const navigate = useNavigate();
  const { session, signOut } = useDemoAuth();

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    document.documentElement.classList.toggle('light', !next);
  };

  const handleSignOut = () => {
    signOut();
    navigate('/login', { replace: true });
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
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: '#FF6384' }} />
        </button>
        <button
          type="button"
          onClick={handleSignOut}
          className="tap w-9 h-9 rounded-full glass flex items-center justify-center"
          aria-label="Encerrar sessão demonstrativa"
          title={`Sessão demonstrativa${session ? ` — ${session.user.email}` : ''}`}
        >
          <LogOut size={16} aria-hidden="true" />
        </button>
        <div className="flex items-center gap-2 glass rounded-pill pl-1 pr-3 py-1">
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: 'linear-gradient(135deg,#C9A65B,#B792FF)' }}>
            {(session?.user.name ?? 'Visitante').charAt(0).toUpperCase()}
          </div>
          <div className="hidden sm:block">
            <div className="text-xs font-semibold leading-tight max-w-[140px] truncate">
              {session?.user.name ?? 'Visitante'}
            </div>
            <div className="text-[10px] text-muted leading-tight">
              {session?.user.roleLabel ?? 'Sem sessão'}
            </div>
          </div>
          {session && (session.user.role === 'SUPER_ADMIN' || session.user.role === 'ADMIN') ? (
            <span className="hidden md:inline rounded-pill border border-gold/40 bg-gold/10 px-1.5 py-0.5 text-[9px] font-bold text-gold-light">
              ADMIN
            </span>
          ) : null}
        </div>
      </div>
    </header>
  );
}
