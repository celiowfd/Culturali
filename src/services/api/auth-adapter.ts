import { getHealth } from './bff';
import { AUTH_MODE, type AuthMode } from './config';
import { getFirebaseClientState } from '@/services/auth/firebase-client';

export interface AuthResolution {
  mode: AuthMode;
  effectiveMode: 'demo' | 'bff';
  bffStatus?: string;
  bffDatabase?: string;
  firebaseStatus?: string;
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
    return {
      mode: 'bff',
      effectiveMode: 'demo',
      bffStatus: health.auth,
      bffDatabase: health.database,
      firebaseStatus: firebase.status,
      fallbackUsed: true,
      reason: `BFF auth=${health.auth}; Firebase client=${firebase.status}; fallback explícito para demo local.`,
    };
  } catch (error) {
    const code = typeof error === 'object' && error && 'code' in error ? String((error as { code?: unknown }).code) : 'UNKNOWN';
    return {
      mode: 'bff',
      effectiveMode: 'demo',
      bffStatus: code,
      firebaseStatus: firebase.status,
      fallbackUsed: true,
      reason: `BFF indisponível (${code}); Firebase client=${firebase.status}; fallback explícito para demo local.`,
    };
  }
}
