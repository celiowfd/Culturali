import { getHealth } from './bff';
import { AUTH_MODE, DEMO_FALLBACK_ENABLED, STRICT_AUTH_ENV, type AuthMode } from './config';
import { getFirebaseClientState } from '@/services/auth/firebase-client';

export interface AuthResolution {
  mode: AuthMode;
  effectiveMode: 'demo' | 'bff' | 'blocked';
  bffStatus?: string;
  bffDatabase?: string;
  firebaseStatus?: string;
  fallbackUsed: boolean;
  reason: string;
}

export async function resolveAuthMode(): Promise<AuthResolution> {
  if (AUTH_MODE !== 'bff') {
    if (STRICT_AUTH_ENV) {
      return {
        mode: 'demo',
        effectiveMode: 'blocked',
        fallbackUsed: false,
        reason: `Acesso bloqueado (fail-closed): AUTH_MODE=demo nao permitido em ${STRICT_AUTH_ENV ? 'ambiente estrito (staging/production)' : 'ambiente atual'}.`,
      };
    }
    return {
      mode: 'demo',
      effectiveMode: 'demo',
      fallbackUsed: false,
      reason: 'AUTH_MODE=demo (padrao seguro).',
    };
  }

  const firebase = getFirebaseClientState();

  try {
    const health = await getHealth();
    if (health.auth === 'CONFIGURED' && firebase.status === 'READY') {
      return {
        mode: 'bff',
        effectiveMode: 'bff',
        bffStatus: health.auth,
        bffDatabase: health.database,
        firebaseStatus: firebase.status,
        fallbackUsed: false,
        reason: 'BFF e Firebase client prontos.',
      };
    }
    if (!DEMO_FALLBACK_ENABLED || STRICT_AUTH_ENV) {
      return {
        mode: 'bff',
        effectiveMode: 'blocked',
        bffStatus: health.auth,
        bffDatabase: health.database,
        firebaseStatus: firebase.status,
        fallbackUsed: false,
        reason: `Acesso bloqueado (fail-closed): BFF auth=${health.auth}; Firebase client=${firebase.status}; fallback demo proibido em ambiente estrito.`,
      };
    }
    return {
      mode: 'bff',
      effectiveMode: 'demo',
      bffStatus: health.auth,
      bffDatabase: health.database,
      firebaseStatus: firebase.status,
      fallbackUsed: true,
      reason: `BFF auth=${health.auth}; Firebase client=${firebase.status}; fallback explicito para demo local.`,
    };
  } catch (error) {
    const code = typeof error === 'object' && error && 'code' in error ? String((error as { code?: unknown }).code) : 'UNKNOWN';
    if (!DEMO_FALLBACK_ENABLED || STRICT_AUTH_ENV) {
      return {
        mode: 'bff',
        effectiveMode: 'blocked',
        bffStatus: code,
        firebaseStatus: firebase.status,
        fallbackUsed: false,
        reason: `Acesso bloqueado (fail-closed): BFF indisponivel (${code}); Firebase client=${firebase.status}; fallback demo proibido em ambiente estrito.`,
      };
    }
    return {
      mode: 'bff',
      effectiveMode: 'demo',
      bffStatus: code,
      firebaseStatus: firebase.status,
      fallbackUsed: true,
      reason: `BFF indisponivel (${code}); Firebase client=${firebase.status}; fallback explicito para demo local.`,
    };
  }
}
