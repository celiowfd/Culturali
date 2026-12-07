export type AuthMode = 'demo' | 'bff';
export type RuntimeEnv = 'local' | 'development' | 'demo' | 'test' | 'staging' | 'production';

const rawBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || '';
const rawMode = (import.meta.env.VITE_AUTH_MODE as string | undefined)?.trim().toLowerCase();
const rawEnv = (import.meta.env.VITE_APP_ENV as string | undefined)?.trim().toLowerCase();

export const API_BASE_URL = rawBase.replace(/\/+$/, '');

export const AUTH_MODE: AuthMode = rawMode === 'bff' ? 'bff' : 'demo';

function resolveRuntimeEnv(): RuntimeEnv {
  if (rawEnv === 'staging' || rawEnv === 'production' || rawEnv === 'test' || rawEnv === 'demo' || rawEnv === 'development' || rawEnv === 'local') {
    return rawEnv;
  }
  // Fallback conservador: build de producao Vite sem VITE_APP_ENV explicito e tratado como production.
  if (import.meta.env.PROD) return 'production';
  return 'local';
}

export const APP_ENV: RuntimeEnv = resolveRuntimeEnv();

/** Ambientes onde fallback demo e proibido quando BFF e solicitado. */
export const STRICT_AUTH_ENV = APP_ENV === 'staging' || APP_ENV === 'production';

/** Demo e o padrao seguro. Modo BFF so e usado quando explicitamente configurado. */
export const DEMO_MODE = AUTH_MODE === 'demo';

/**
 * Fallback demo so e permitido em ambientes nao estritos (local/dev/demo/test).
 * Em staging/producao o sistema deve falhar fechado quando BFF real nao estiver pronto.
 */
export const DEMO_FALLBACK_ENABLED = !STRICT_AUTH_ENV;

export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return API_BASE_URL ? `${API_BASE_URL}${normalized}` : normalized;
}
