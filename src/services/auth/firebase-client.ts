import { isFirebasePublicConfigPresent, readFirebasePublicConfig } from './firebase-config';

export type FirebaseClientStatus = 'NOT_CONFIGURED' | 'SDK_NOT_INSTALLED' | 'READY';

export interface FirebaseClientState {
  status: FirebaseClientStatus;
  detail: string;
}

export function getFirebaseClientState(): FirebaseClientState {
  const config = readFirebasePublicConfig();
  if (!config) {
    return {
      status: 'NOT_CONFIGURED',
      detail: 'Firebase público não configurado (VITE_FIREBASE_* ausentes).',
    };
  }
  // SDK client (`firebase`) não está instalado neste repo no momento.
  // Este esqueleto evita alegar integração real e mantém o ponto único de troca.
  return {
    status: 'SDK_NOT_INSTALLED',
    detail: 'Config pública presente, mas SDK Firebase client não instalado/integrado.',
  };
}

export async function getFirebaseIdToken(): Promise<string> {
  const state = getFirebaseClientState();
  const error = new Error(state.detail);
  (error as Error & { code?: string }).code = state.status;
  throw error;
}

export function isFirebaseReadyForRealAuth(): boolean {
  return getFirebaseClientState().status === 'READY' && isFirebasePublicConfigPresent();
}
