// Trilha de auditoria local — Admin master (demonstração).
// Cada evento é encadeado por hash (SHA-256 quando WebCrypto existe, FNV-1a
// como fallback) para evidenciar adulteração. O armazenamento é local ao
// navegador; NÃO substitui a auditoria de servidor (`server/audit.mjs`) e não
// é prova legal, certificação ou controle de acesso real (ADR-0007).

import type { Role } from '@contracts/authorization-contracts';

export const AUDIT_STORAGE_KEY = 'culturali.security.audit.v1';
export const AUDIT_MAX_ENTRIES = 500;
export const AUDIT_EVENT_NAME = 'culturali:audit-updated';

export const AUDIT_CATEGORIES = ['AUTH', 'ACCESS', 'ADMIN', 'DOCUMENT', 'CONTENT', 'SECURITY'] as const;
export type AuditCategory = (typeof AUDIT_CATEGORIES)[number];

export type AuditSeverity = 'info' | 'warning' | 'critical';

export const AUDIT_ACTIONS = {
  AUTH_LOGIN: 'AUTH_SESSION_CONTEXT',
  AUTH_LOGOUT: 'AUTH_SESSION_END',
  ACCESS_DENIED: 'ACCESS_DENIED',
  CMS_TOOL_TOGGLE: 'CMS_EDIT',
  DOCUMENT_UPLOAD: 'DOCUMENT_UPLOAD',
  DOCUMENT_DELETE: 'DOCUMENT_DELETE',
  ANALYSIS_EXPORT: 'ANALYSIS_EXPORT',
  VAULT_CREATE: 'VAULT_CREATE',
  VAULT_UNLOCK: 'VAULT_UNLOCK',
  VAULT_UNLOCK_FAILED: 'VAULT_UNLOCK_FAILED',
  VAULT_LOCK: 'VAULT_LOCK',
  VAULT_SECRET_CREATE: 'VAULT_SECRET_CREATE',
  VAULT_SECRET_REVEAL: 'VAULT_SECRET_REVEAL',
  VAULT_SECRET_DELETE: 'VAULT_SECRET_DELETE',
  VAULT_RESET: 'VAULT_RESET',
  AUDIT_EXPORT: 'AUDIT_EXPORT',
  AUDIT_VERIFY: 'AUDIT_VERIFY',
} as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[keyof typeof AUDIT_ACTIONS];

interface ActionDescriptor {
  category: AuditCategory;
  severity: AuditSeverity;
  label: string;
}

const ACTION_DESCRIPTORS: Record<AuditAction, ActionDescriptor> = {
  AUTH_SESSION_CONTEXT: { category: 'AUTH', severity: 'info', label: 'Sessão iniciada' },
  AUTH_SESSION_END: { category: 'AUTH', severity: 'info', label: 'Sessão encerrada' },
  ACCESS_DENIED: { category: 'ACCESS', severity: 'warning', label: 'Acesso negado' },
  CMS_EDIT: { category: 'ADMIN', severity: 'info', label: 'Catálogo CMS alterado' },
  DOCUMENT_UPLOAD: { category: 'DOCUMENT', severity: 'info', label: 'Documento anexado' },
  DOCUMENT_DELETE: { category: 'DOCUMENT', severity: 'warning', label: 'Documento removido' },
  ANALYSIS_EXPORT: { category: 'DOCUMENT', severity: 'info', label: 'PDF da análise exportado' },
  VAULT_CREATE: { category: 'SECURITY', severity: 'warning', label: 'Cofre criado' },
  VAULT_UNLOCK: { category: 'SECURITY', severity: 'info', label: 'Cofre desbloqueado' },
  VAULT_UNLOCK_FAILED: { category: 'SECURITY', severity: 'warning', label: 'Falha ao desbloquear cofre' },
  VAULT_LOCK: { category: 'SECURITY', severity: 'info', label: 'Cofre bloqueado' },
  VAULT_SECRET_CREATE: { category: 'SECURITY', severity: 'warning', label: 'Segredo cadastrado' },
  VAULT_SECRET_REVEAL: { category: 'SECURITY', severity: 'warning', label: 'Segredo exibido' },
  VAULT_SECRET_DELETE: { category: 'SECURITY', severity: 'warning', label: 'Segredo removido' },
  VAULT_RESET: { category: 'SECURITY', severity: 'critical', label: 'Cofre apagado' },
  AUDIT_EXPORT: { category: 'SECURITY', severity: 'info', label: 'Trilha exportada' },
  AUDIT_VERIFY: { category: 'SECURITY', severity: 'info', label: 'Integridade verificada' },
};

/** Ações que exigem justificativa explícita, como no BFF (`server/audit.mjs`). */
const MUTATION_ACTIONS = new Set<AuditAction>([
  'CMS_EDIT',
  'DOCUMENT_UPLOAD',
  'DOCUMENT_DELETE',
  'VAULT_CREATE',
  'VAULT_SECRET_CREATE',
  'VAULT_SECRET_DELETE',
  'VAULT_RESET',
]);

export type AuditHashAlgorithm = 'SHA-256' | 'FNV-1a';

export interface AuditActor {
  name: string;
  email: string;
  role: Role | 'DEMO';
}

export interface AuditEntry {
  id: string;
  sequence: number;
  at: string;
  actor: AuditActor;
  action: AuditAction;
  category: AuditCategory;
  severity: AuditSeverity;
  summary: string;
  resource?: string;
  reason?: string;
  metadata: Record<string, string | number | boolean>;
  prevHash: string;
  hash: string;
  algorithm: AuditHashAlgorithm;
}

export interface AuditStore {
  version: 1;
  /** Hash do último evento descartado; mantém a cadeia verificável após poda. */
  anchor: string;
  nextSequence: number;
  pruned: number;
  entries: AuditEntry[];
}

export interface AuditInput {
  action: AuditAction;
  actor: AuditActor;
  summary: string;
  resource?: string;
  reason?: string;
  metadata?: Record<string, string | number | boolean | null | undefined>;
  severity?: AuditSeverity;
}

export interface AuditVerification {
  ok: boolean;
  checked: number;
  brokenAt?: number;
  reason?: string;
  algorithm?: AuditHashAlgorithm;
}

export interface AuditExportPayload {
  exportedAt: string;
  generatedBy: string;
  notice: string;
  entryCount: number;
  pruned: number;
  anchor: string;
  verification: AuditVerification;
  entries: AuditEntry[];
}

type AuditStorage = Pick<Storage, 'getItem' | 'setItem'>;

function getStorage(): AuditStorage | null {
  try {
    if (typeof globalThis.localStorage !== 'undefined') return globalThis.localStorage;
  } catch {
    // Acesso ao localStorage pode ser bloqueado por política do navegador.
  }
  return null;
}

function emptyStore(): AuditStore {
  return { version: 1, anchor: 'GENESIS', nextSequence: 1, pruned: 0, entries: [] };
}

export function readAuditStore(): AuditStore {
  const storage = getStorage();
  if (!storage) return emptyStore();
  try {
    const raw = storage.getItem(AUDIT_STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Partial<AuditStore> | null;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.entries)) return emptyStore();
    return {
      version: 1,
      anchor: typeof parsed.anchor === 'string' ? parsed.anchor : 'GENESIS',
      nextSequence:
        typeof parsed.nextSequence === 'number' && parsed.nextSequence > 0 ? parsed.nextSequence : 1,
      pruned: typeof parsed.pruned === 'number' && parsed.pruned >= 0 ? parsed.pruned : 0,
      entries: parsed.entries as AuditEntry[],
    };
  } catch {
    return emptyStore();
  }
}

function writeAuditStore(store: AuditStore): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Sem espaço ou storage bloqueado: a interface segue, mas sem persistir.
  }
}

function notifyAuditChanged(): void {
  try {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new Event(AUDIT_EVENT_NAME));
    }
  } catch {
    // Evento é apenas um atalho de reatividade da UI.
  }
}

function createId(): string {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function') {
    return `aud-${globalThis.crypto.randomUUID()}`;
  }
  return `aud-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function hasSubtle(): boolean {
  return Boolean(globalThis.crypto?.subtle && typeof globalThis.crypto.subtle.digest === 'function');
}

function fnv1a(value: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return `fnv1a-${hash.toString(16).padStart(8, '0')}`;
}

export async function computeAuditHash(
  payload: string,
  algorithm: AuditHashAlgorithm,
): Promise<string> {
  if (algorithm === 'SHA-256' && hasSubtle()) {
    const digest = await globalThis.crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(payload),
    );
    const hex = Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
    return `sha256-${hex}`;
  }
  return fnv1a(payload);
}

function sortRecord(
  metadata: Record<string, string | number | boolean>,
): Record<string, string | number | boolean> {
  const sorted: Record<string, string | number | boolean> = {};
  for (const key of Object.keys(metadata).sort()) sorted[key] = metadata[key];
  return sorted;
}

export function sanitizeAuditMetadata(
  metadata: AuditInput['metadata'],
): Record<string, string | number | boolean> {
  if (!metadata) return {};
  const sanitized: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(metadata)) {
    if (value === null || value === undefined) continue;
    const safeKey = /pass|senha|secret|segredo|token|credential|credencial|chave|private|certificate|certificado/i.test(
      key,
    )
      ? `${key}_redigido`
      : key;
    sanitized[safeKey] =
      typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, 160) : value;
  }
  return sortRecord(sanitized);
}

function entryPayload(entry: Omit<AuditEntry, 'hash'>): string {
  return JSON.stringify({
    sequence: entry.sequence,
    at: entry.at,
    actor: entry.actor,
    action: entry.action,
    category: entry.category,
    severity: entry.severity,
    summary: entry.summary,
    resource: entry.resource ?? null,
    reason: entry.reason ?? null,
    metadata: entry.metadata,
    prevHash: entry.prevHash,
    algorithm: entry.algorithm,
  });
}

function pruneStore(store: AuditStore): void {
  const overflow = store.entries.length - AUDIT_MAX_ENTRIES;
  if (overflow <= 0) return;
  const dropped = store.entries.slice(0, overflow);
  const lastDropped = dropped[dropped.length - 1];
  if (lastDropped) store.anchor = lastDropped.hash;
  store.entries = store.entries.slice(overflow);
  store.pruned += overflow;
}

async function appendInternal(input: AuditInput): Promise<AuditEntry> {
  const descriptor = ACTION_DESCRIPTORS[input.action];
  const store = readAuditStore();
  const prevHash =
    store.entries.length > 0 ? store.entries[store.entries.length - 1].hash : store.anchor;

  const base: Omit<AuditEntry, 'hash'> = {
    id: createId(),
    sequence: store.nextSequence,
    at: new Date().toISOString(),
    actor: {
      name: input.actor.name.trim().slice(0, 80) || 'Pessoa não identificada',
      email: input.actor.email.trim().toLowerCase().slice(0, 120),
      role: input.actor.role,
    },
    action: input.action,
    category: descriptor.category,
    severity: input.severity ?? descriptor.severity,
    summary: input.summary.trim().replace(/\s+/g, ' ').slice(0, 240),
    metadata: sanitizeAuditMetadata(input.metadata),
    prevHash,
    algorithm: hasSubtle() ? 'SHA-256' : 'FNV-1a',
  };
  if (input.resource) base.resource = input.resource.trim().slice(0, 160);
  if (input.reason) base.reason = input.reason.trim().replace(/\s+/g, ' ').slice(0, 240);

  const hash = await computeAuditHash(entryPayload(base), base.algorithm);
  const entry: AuditEntry = { ...base, hash };

  store.entries.push(entry);
  store.nextSequence += 1;
  pruneStore(store);
  writeAuditStore(store);
  notifyAuditChanged();
  return entry;
}

let appendQueue: Promise<unknown> = Promise.resolve();

/** Serializa gravações para que a cadeia de hashes não sofra corrida. */
export function appendAuditEvent(input: AuditInput): Promise<AuditEntry> {
  const run = appendQueue.then(() => appendInternal(input));
  appendQueue = run.catch(() => undefined);
  return run;
}

export async function recordAudit(input: AuditInput): Promise<AuditEntry> {
  if (MUTATION_ACTIONS.has(input.action) && !input.reason?.trim()) {
    throw new Error(`Ação ${input.action} exige justificativa (reason).`);
  }
  return appendAuditEvent(input);
}

export function getAuditTrail(): AuditEntry[] {
  return readAuditStore().entries;
}

export function auditActionLabel(action: AuditAction): string {
  return ACTION_DESCRIPTORS[action]?.label ?? action;
}

export async function verifyAuditStore(store: AuditStore): Promise<AuditVerification> {
  let previousHash = store.anchor;
  let previousSequence = store.entries.length > 0 ? store.entries[0].sequence - 1 : 0;
  let algorithm: AuditHashAlgorithm | undefined = store.entries[0]?.algorithm;

  for (let index = 0; index < store.entries.length; index += 1) {
    const entry = store.entries[index];
    if (entry.sequence !== previousSequence + 1) {
      return {
        ok: false,
        checked: index,
        brokenAt: index,
        reason: 'Sequência de eventos descontínua.',
        algorithm,
      };
    }
    if (entry.prevHash !== previousHash) {
      return {
        ok: false,
        checked: index,
        brokenAt: index,
        reason: 'Encadeamento de hash rompido.',
        algorithm,
      };
    }
    const { hash, ...withoutHash } = entry;
    const expected = await computeAuditHash(entryPayload(withoutHash), entry.algorithm);
    if (expected !== hash) {
      return {
        ok: false,
        checked: index,
        brokenAt: index,
        reason: 'Hash do evento não corresponde ao conteúdo.',
        algorithm,
      };
    }
    previousHash = hash;
    previousSequence = entry.sequence;
    algorithm = entry.algorithm;
  }

  return { ok: true, checked: store.entries.length, algorithm };
}

export async function verifyAuditTrail(): Promise<AuditVerification> {
  return verifyAuditStore(readAuditStore());
}

export function subscribeAudit(listener: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
    return () => undefined;
  }
  window.addEventListener(AUDIT_EVENT_NAME, listener);
  return () => window.removeEventListener(AUDIT_EVENT_NAME, listener);
}

export function buildAuditExport(
  store: AuditStore,
  verification: AuditVerification,
  exportedAt = new Date().toISOString(),
): AuditExportPayload {
  return {
    exportedAt,
    generatedBy: 'culturali.org — auditoria local demonstrativa',
    notice:
      'Trilha local do navegador com encadeamento de hash. Não é auditoria de servidor, não tem validade legal e não comprova autenticação real.',
    entryCount: store.entries.length,
    pruned: store.pruned,
    anchor: store.anchor,
    verification,
    entries: store.entries,
  };
}

/** Baixa a trilha em JSON. Retorna false quando o navegador não permite download. */
export function downloadAuditTrail(store: AuditStore, verification: AuditVerification): boolean {
  try {
    if (typeof document === 'undefined' || typeof URL.createObjectURL !== 'function') return false;
    const payload = buildAuditExport(store, verification);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `auditoria-culturali-${payload.exportedAt.slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    return true;
  } catch {
    return false;
  }
}
