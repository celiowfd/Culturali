// Verificação de ID token do Firebase — F1 / ADR-0002.
// Sem projeto, credenciais ou admin SDK configurados, o estado é NOT_CONFIGURED e toda
// verificação falha explicitamente. Nenhum papel é inferido do token.

import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

export function createFirebaseVerifier({ projectId, serviceAccountJson } = {}) {
  let auth = null;
  let status = 'NOT_CONFIGURED';
  let detail = 'Firebase Auth não configurado neste ambiente.';

  try {
    if (!projectId && !serviceAccountJson) {
      const error = new Error(detail);
      error.code = 'AUTH_NOT_CONFIGURED';
      throw error;
    }

    const app = getApps()[0] ?? initializeApp(
      serviceAccountJson
        ? { credential: cert(JSON.parse(serviceAccountJson)) }
        : { projectId },
    );
    auth = getAuth(app);
    status = 'CONFIGURED';
    detail = 'Firebase Auth configurado; token ainda não verificado nesta inicialização.';
  } catch (error) {
    if (error.code === 'AUTH_NOT_CONFIGURED') {
      status = 'NOT_CONFIGURED';
      detail = error.message;
    } else {
      status = 'BLOCKED';
      detail = 'Firebase Auth não pôde ser inicializado. Verifique a configuração do servidor.';
    }
  }

  return {
    get status() {
      return status;
    },
    get detail() {
      return detail;
    },
    async verifyIdToken(token) {
      if (status !== 'CONFIGURED' || !auth) {
        const error = new Error(detail);
        error.code = 'AUTH_NOT_CONFIGURED';
        throw error;
      }

      try {
        const decoded = await auth.verifyIdToken(token);
        return {
          uid: decoded.uid,
          email: decoded.email ?? null,
          name: decoded.name ?? null,
        };
      } catch {
        const error = new Error('Token inválido, expirado ou não verificado.');
        error.code = 'INVALID_TOKEN';
        throw error;
      }
    },
  };
}
