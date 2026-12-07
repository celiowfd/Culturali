import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import type { Role } from '@contracts/authorization-contracts';
import { AUDIT_ACTIONS, recordAudit } from '@/modules/security/audit';
import { AUTH_MODE, STRICT_AUTH_ENV, type AuthMode } from '@/services/api/config';
import { resolveAuthMode, type AuthResolution } from '@/services/api/auth-adapter';

const STORAGE_KEY = 'culturali.demo.session.v1';

/** E-mail convencionado para abrir a demonstração como Admin master. */
export const ADMIN_MASTER_DEMO_EMAIL = 'admin@culturali.org';
export const ADMIN_MASTER_DEMO_PASSWORD = 'admin-demo-2026';

const KNOWN_ROLES: readonly Role[] = [
  'VISITANTE',
  'AGENTE',
  'GESTOR',
  'CURADOR',
  'EDITOR',
  'ADMIN',
  'SUPER_ADMIN',
];

export interface DemoSession {
  token: string;
  user: {
    name: string;
    email: string;
    role: Role;
    roleLabel: string;
  };
  issuedAt: string;
  auth?: {
    mode: AuthMode;
    effectiveMode: 'demo' | 'bff' | 'blocked';
    fallbackUsed: boolean;
    bffStatus?: string;
    firebaseStatus?: string;
    reason: string;
  };
}

interface DemoAuthContextValue {
  session: DemoSession | null;
  authMode: AuthMode;
  lastAuthResolution: AuthResolution | null;
  signIn: (email: string) => Promise<DemoSession>;
  signOut: () => void;
}

const DemoAuthContext = createContext<DemoAuthContextValue | null>(null);

export function resolveDemoRole(email: string): Role {
  const normalized = email.trim().toLowerCase();
  const local = normalized.split('@')[0] ?? '';
  return normalized === ADMIN_MASTER_DEMO_EMAIL || local === 'admin' ? 'SUPER_ADMIN' : 'AGENTE';
}

export function roleLabel(role: Role): string {
  switch (role) {
    case 'SUPER_ADMIN':
      return 'Admin master (demo)';
    case 'ADMIN':
      return 'Administrador (demo)';
    case 'EDITOR':
      return 'Editor (demo)';
    case 'CURADOR':
      return 'Curador (demo)';
    case 'GESTOR':
      return 'Gestor (demo)';
    case 'VISITANTE':
      return 'Visitante (demo)';
    default:
      return 'Agente cultural (demo)';
  }
}

function normalizeSession(parsed: Partial<DemoSession> | null): DemoSession | null {
  if (!parsed || typeof parsed.token !== 'string') return null;
  if (typeof parsed.user?.email !== 'string' || !parsed.user.email.trim()) return null;
  const role = KNOWN_ROLES.includes(parsed.user.role as Role)
    ? (parsed.user.role as Role)
    : resolveDemoRole(parsed.user.email);
  return {
    token: parsed.token,
    user: {
      name:
        typeof parsed.user.name === 'string' && parsed.user.name.trim()
          ? parsed.user.name
          : nameFromEmail(parsed.user.email),
      email: parsed.user.email,
      role,
      roleLabel: roleLabel(role),
    },
    issuedAt: typeof parsed.issuedAt === 'string' ? parsed.issuedAt : new Date().toISOString(),
    auth:
      parsed.auth && typeof parsed.auth === 'object'
        ? {
            mode: parsed.auth.mode === 'bff' ? 'bff' : 'demo',
            effectiveMode: parsed.auth.effectiveMode === 'bff' ? 'bff' : parsed.auth.effectiveMode === 'blocked' ? 'blocked' : 'demo',
            fallbackUsed: parsed.auth.fallbackUsed === true,
            bffStatus: typeof parsed.auth.bffStatus === 'string' ? parsed.auth.bffStatus : undefined,
            firebaseStatus: typeof (parsed.auth as { firebaseStatus?: unknown }).firebaseStatus === 'string'
              ? ((parsed.auth as { firebaseStatus?: string }).firebaseStatus)
              : undefined,
            reason: typeof parsed.auth.reason === 'string' ? parsed.auth.reason : '',
          }
        : undefined,
  };
}

function readStoredSession(): DemoSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const session = normalizeSession(JSON.parse(raw) as Partial<DemoSession>);
    if (!session) return null;
    // Fail-closed: sessao demo/fallback nao e aceita em staging/producao.
    if (STRICT_AUTH_ENV) {
      const effective = session.auth?.effectiveMode;
      const isDemoLike = effective !== 'bff' || session.auth?.fallbackUsed === true || session.auth?.mode === 'demo';
      if (isDemoLike) {
        window.sessionStorage.removeItem(STORAGE_KEY);
        return null;
      }
    }
    return session;
  } catch {
    return null;
  }
}

function persistSession(session: DemoSession | null) {
  if (typeof window === 'undefined') return;
  try {
    if (session) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // sessionStorage indisponível: a sessão continua apenas em memória.
  }
}

function createToken() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `demo_${crypto.randomUUID()}`;
  }
  return `demo_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

function nameFromEmail(email: string) {
  const local = email.split('@')[0]?.replace(/[._-]+/g, ' ').trim() ?? '';
  if (!local) return 'Agente convidado';
  return local.replace(/\b\w/g, (char) => char.toUpperCase());
}

export function DemoAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<DemoSession | null>(readStoredSession);
  const [lastAuthResolution, setLastAuthResolution] = useState<AuthResolution | null>(null);

  const signIn = useCallback(async (email: string) => {
    const resolution = await resolveAuthMode();
    setLastAuthResolution(resolution);
    if (resolution.effectiveMode === 'blocked') {
      throw new Error(resolution.reason || 'Acesso bloqueado: autenticacao real nao configurada para este ambiente.');
    }
    const role = resolveDemoRole(email);
    const next: DemoSession = {
      token: createToken(),
      user: { name: nameFromEmail(email), email, role, roleLabel: roleLabel(role) },
      issuedAt: new Date().toISOString(),
      auth: {
        mode: resolution.mode,
        effectiveMode: resolution.effectiveMode,
        fallbackUsed: resolution.fallbackUsed,
        bffStatus: resolution.bffStatus,
        firebaseStatus: resolution.firebaseStatus,
        reason: resolution.reason,
      },
    };
    setSession(next);
    persistSession(next);
    void recordAudit({
      action: AUDIT_ACTIONS.AUTH_LOGIN,
      actor: { name: next.user.name, email, role },
      summary: resolution.fallbackUsed
        ? `Sessão demonstrativa iniciada como ${roleLabel(role)} (fallback: BFF indisponível/não configurado).`
        : `Sessão demonstrativa iniciada como ${roleLabel(role)}.`,
      metadata: {
        role,
        tokenType: 'demo',
        storage: 'sessionStorage',
        authMode: resolution.mode,
        effectiveMode: resolution.effectiveMode,
        fallbackUsed: resolution.fallbackUsed,
        bffStatus: resolution.bffStatus ?? null,
        firebaseStatus: resolution.firebaseStatus ?? null,
      },
    }).catch(() => undefined);
    return next;
  }, []);

  const signOut = useCallback(() => {
    const current = session;
    setSession(null);
    persistSession(null);
    if (current) {
      void recordAudit({
        action: AUDIT_ACTIONS.AUTH_LOGOUT,
        actor: {
          name: current.user.name,
          email: current.user.email,
          role: current.user.role,
        },
        summary: 'Sessão demonstrativa encerrada.',
        metadata: { role: current.user.role },
      }).catch(() => undefined);
    }
  }, [session]);

  const value = useMemo(
    () => ({ session, authMode: AUTH_MODE, lastAuthResolution, signIn, signOut }),
    [session, lastAuthResolution, signIn, signOut],
  );

  return <DemoAuthContext.Provider value={value}>{children}</DemoAuthContext.Provider>;
}

export function useDemoAuth(): DemoAuthContextValue {
  const value = useContext(DemoAuthContext);
  if (!value) throw new Error('useDemoAuth precisa estar dentro de DemoAuthProvider.');
  return value;
}

export function useIsAdminMaster(): boolean {
  const { session } = useDemoAuth();
  return session?.user.role === 'SUPER_ADMIN' || session?.user.role === 'ADMIN';
}

export function RequireDemoSession({ children }: { children: ReactNode }) {
  const { session } = useDemoAuth();
  const location = useLocation();

  if (!session) {
    const redirect = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?redirect=${encodeURIComponent(redirect)}`} replace />;
  }

  return <>{children}</>;
}

const deniedLogged = new Set<string>();

export function RequireAdminMaster({ children }: { children: ReactNode }) {
  const { session } = useDemoAuth();
  const location = useLocation();
  const isAdmin = session?.user.role === 'SUPER_ADMIN' || session?.user.role === 'ADMIN';

  useEffect(() => {
    if (!session || isAdmin) return;
    const key = `${session.token}:${location.pathname}`;
    if (deniedLogged.has(key)) return;
    deniedLogged.add(key);
    void recordAudit({
      action: AUDIT_ACTIONS.ACCESS_DENIED,
      actor: { name: session.user.name, email: session.user.email, role: session.user.role },
      summary: 'Tentativa de acesso a uma área restrita ao Admin master.',
      resource: location.pathname,
      metadata: { role: session.user.role, path: location.pathname },
    }).catch(() => undefined);
  }, [isAdmin, location.pathname, session]);

  if (!isAdmin) {
    return (
      <div className="glass-strong rounded-card border border-coral/30 p-xl max-w-2xl mx-auto mt-xl">
        <div className="flex items-start gap-sm">
          <span className="mt-0.5 shrink-0 text-coral">
            <ShieldAlert size={22} aria-hidden="true" />
          </span>
          <div className="space-y-sm">
            <h1 className="font-display text-display-sm text-ivory">Área do Admin master</h1>
            <p className="text-body-sm text-ivory/75 leading-relaxed">
              Esta área é reservada ao perfil <strong className="text-ivory">Admin master</strong> na
              demonstração. A verificação é apenas de interface (UX), não é autorização real
              (ADR-0007) e a tentativa foi registrada na trilha local de auditoria.
            </p>
            <p className="text-[11px] text-muted">
              Para explorar, saia e entre novamente com o e-mail de demonstração{' '}
              <code className="font-mono text-gold-light">{ADMIN_MASTER_DEMO_EMAIL}</code>.
            </p>
            <Link to="/app" className="public-btn public-btn-gold">
              Voltar ao painel
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
