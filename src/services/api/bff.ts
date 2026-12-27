import { apiRequest } from './client';

export interface BffHealth {
  status: string;
  database: string;
  auth: string;
  time: string;
}

export interface BffContext {
  userId: string;
  firebaseUid: string;
  role: string;
  organizationId?: string;
  territoryId?: string;
}

export interface BffSession {
  context: BffContext;
  profile: { displayName: string; email: string | null };
}

export interface AccessDecision {
  allowed: boolean;
  reason: string;
}

export function getHealth() {
  return apiRequest<BffHealth>('/api/v1/health', { method: 'GET' });
}

export function getSessionContext(token: string) {
  return apiRequest<BffSession>('/api/v1/auth/session-context', {
    method: 'POST',
    token,
  });
}

export function getMe(token: string) {
  return apiRequest<{ context: BffContext }>('/api/v1/me', { method: 'GET', token });
}

export function checkAccess(token: string, action: string, resource: Record<string, unknown> = {}) {
  return apiRequest<AccessDecision>('/api/v1/access-check', {
    method: 'POST',
    token,
    body: { action, resource },
  });
}
