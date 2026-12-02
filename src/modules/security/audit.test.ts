// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AUDIT_STORAGE_KEY,
  AUDIT_ACTIONS,
  appendAuditEvent,
  buildAuditExport,
  readAuditStore,
  recordAudit,
  verifyAuditStore,
  verifyAuditTrail,
} from './audit';

function createLocalStorageMock(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

const actor = { name: 'Admin Demo', email: 'admin@culturali.org', role: 'SUPER_ADMIN' as const };

describe('audit trail local', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createLocalStorageMock());
    localStorage.removeItem(AUDIT_STORAGE_KEY);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('registra eventos com metadados redigidos e cadeia íntegra', async () => {
    await recordAudit({
      action: AUDIT_ACTIONS.AUTH_LOGIN,
      actor,
      summary: 'Sessão iniciada.',
      metadata: { role: 'SUPER_ADMIN', token: 'demo-secret', password: 'nao-deve-aparecer' },
    });
    await recordAudit({
      action: AUDIT_ACTIONS.CMS_TOOL_TOGGLE,
      actor,
      summary: 'Ferramenta alterada.',
      resource: '/app/admin/cms#tool-1',
      reason: 'Teste de auditoria.',
      metadata: { before: 'inactive', after: 'active' },
    });

    const store = readAuditStore();
    expect(store.entries).toHaveLength(2);
    expect(store.entries[0].sequence).toBe(1);
    expect(store.entries[1].prevHash).toBe(store.entries[0].hash);
    expect(store.entries[0].metadata.token_redigido).toBe('demo-secret');
    expect(store.entries[0].metadata.password_redigido).toBe('nao-deve-aparecer');
    expect(Object.keys(store.entries[0].metadata)).not.toContain('token');
    expect(Object.keys(store.entries[0].metadata)).not.toContain('password');

    const verification = await verifyAuditTrail();
    expect(verification.ok).toBe(true);
    expect(verification.checked).toBe(2);
  });

  it('detecta adulteração de conteúdo', async () => {
    await appendAuditEvent({
      action: AUDIT_ACTIONS.AUTH_LOGIN,
      actor,
      summary: 'Evento original.',
    });

    const store = readAuditStore();
    store.entries[0].summary = 'Evento adulterado';
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(store));

    const verification = await verifyAuditStore(readAuditStore());
    expect(verification.ok).toBe(false);
    expect(verification.reason).toMatch(/hash/i);
  });

  it('exige justificativa para ações mutáveis', async () => {
    await expect(
      recordAudit({
        action: AUDIT_ACTIONS.CMS_TOOL_TOGGLE,
        actor,
        summary: 'Sem justificativa.',
      }),
    ).rejects.toThrow(/justificativa/i);
  });

  it('exporta JSON com aviso de fronteira e verificação', async () => {
    await appendAuditEvent({
      action: AUDIT_ACTIONS.AUDIT_VERIFY,
      actor,
      summary: 'Verificação executada.',
    });
    const store = readAuditStore();
    const verification = await verifyAuditStore(store);
    const payload = buildAuditExport(store, verification, '2026-12-01T12:00:00.000Z');

    expect(payload.generatedBy).toMatch(/culturali\.org/);
    expect(payload.notice).toMatch(/não tem validade legal/i);
    expect(payload.entryCount).toBe(1);
    expect(payload.verification.ok).toBe(true);
  });
});
