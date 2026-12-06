import { getHealth } from './bff';
import { AUTH_MODE, type AuthMode } from './config';

export interface AuthResolution {
  mode: AuthMode;
  effectiveMode: 'demo' | 'bff';
  bffStatus?: string;
  bffDatabase?: string;
  fallbackUsed: boolean;
  reason: string;
}

export async function resolveAuthMode(): Promise<AuthResolution> {
  if (AUTH_MODE !== 'bff') {
    return {
      mode: 'demo',
      effectiveMode: 'demo',
      fallbackUsed: false,
      reason: 'AUTH_MODE=demo (padrão seguro).',
    };
  }

  try {
    const health = await getHealth();
    if (health.auth === 'CONFIGURED') {
      return {
        mode: 'bff',
        effectiveMode: 'bff',
        bffStatus: health.auth,
        bffDatabase: health.database,
        fallbackUsed: false,
        reason: 'BFF configurado; fluxo Firebase ainda não ligado neste adaptador.',
      };
    }
    return {
      mode: 'bff',
      effectiveMode: 'demo',
      bffStatus: health.auth,
      bffDatabase: health.database,
      fallbackUsed: true,
      reason: `BFF respondeu auth=${health.auth}; fallback explícito para demo local.`,
    };
  } catch (error) {
    const code = typeof error === 'object' && error && 'code' in error ? String((error as { code?: unknown }).code) : 'UNKNOWN';
    return {
      mode: 'bff',
      effectiveMode: 'demo',
      bffStatus: code,
      fallbackUsed: true,
      reason: `BFF indisponível (${code}); fallback explícito para demo local.`,
    };
  }
}
