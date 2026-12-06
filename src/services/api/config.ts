export type AuthMode = 'demo' | 'bff';

const rawBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || '';
const rawMode = (import.meta.env.VITE_AUTH_MODE as string | undefined)?.trim().toLowerCase();

export const API_BASE_URL = rawBase.replace(/\/+$/, '');

export const AUTH_MODE: AuthMode = rawMode === 'bff' ? 'bff' : 'demo';

/** Demo é o padrão seguro. Modo BFF só é usado quando explicitamente configurado. */
export const DEMO_MODE = AUTH_MODE === 'demo';

export const DEMO_FALLBACK_ENABLED =
  (import.meta.env.VITE_DEMO_FALLBACK as string | undefined)?.trim().toLowerCase() === 'true' ||
  DEMO_MODE;

export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return API_BASE_URL ? `${API_BASE_URL}${normalized}` : normalized;
}
