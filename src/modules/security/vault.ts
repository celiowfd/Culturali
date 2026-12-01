// Cofre local de segredos — demonstração.
// Metadados e conteúdo cifrado ficam no localStorage deste navegador. A chave
// AES-GCM é derivada da frase secreta (PBKDF2) e só existe em memória.
// Não há sincronização, backup, recuperação de frase, RBAC de servidor ou
// integração com gerenciador de segredos. Não guarde credenciais reais.

import {
  MIN_PASSPHRASE_LENGTH,
  VAULT_KDF,
  createVaultVerifier,
  decryptText,
  deriveVaultKey,
  encryptText,
  randomBase64,
  verifyVaultKey,
  type EncryptedPayload,
} from './vault-crypto';

export const VAULT_STORAGE_KEY = 'culturali.security.vault.v1';

export const VAULT_CATEGORIES = ['credencial', 'api', 'certificado', 'nota', 'outro'] as const;
export type VaultCategory = (typeof VAULT_CATEGORIES)[number];

export const VAULT_CATEGORY_LABELS: Record<VaultCategory, string> = {
  credencial: 'Credencial',
  api: 'Chave de API',
  certificado: 'Certificado',
  nota: 'Nota sensível',
  outro: 'Outro',
};

export interface VaultSecretRecord {
  id: string;
  label: string;
  category: VaultCategory;
  createdAt: string;
  updatedAt: string;
  cipher: EncryptedPayload;
}

export interface VaultFile {
  version: 1;
  createdAt: string;
  updatedAt: string;
  kdf: {
    name: typeof VAULT_KDF.name;
    hash: typeof VAULT_KDF.hash;
    iterations: number;
    salt: string;
  };
  verifier: EncryptedPayload;
  secrets: VaultSecretRecord[];
}

export interface VaultSecretMetadata {
  id: string;
  label: string;
  category: VaultCategory;
  createdAt: string;
  updatedAt: string;
}

export interface VaultSecretInput {
  label: string;
  category: VaultCategory;
  value: string;
  username?: string;
  note?: string;
}

export interface VaultSecretPayload {
  value: string;
  username?: string;
  note?: string;
}

export interface VaultDescription {
  createdAt: string;
  updatedAt: string;
  iterations: number;
  secretCount: number;
}

export type VaultErrorCode =
  | 'unavailable'
  | 'not-found'
  | 'already-exists'
  | 'weak-passphrase'
  | 'invalid-passphrase'
  | 'locked'
  | 'corrupt'
  | 'invalid-input';

export class VaultError extends Error {
  readonly code: VaultErrorCode;

  constructor(code: VaultErrorCode, message: string) {
    super(message);
    this.name = 'VaultError';
    this.code = code;
  }
}

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function resolveStorage(): KeyValueStorage | null {
  try {
    if (typeof globalThis.localStorage !== 'undefined') return globalThis.localStorage;
  } catch {
    // Storage bloqueado por política do navegador.
  }
  return null;
}

function nowIso(): string {
  return new Date().toISOString();
}

function createSecretId(): string {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function') {
    return `sec-${globalThis.crypto.randomUUID()}`;
  }
  return `sec-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function isEncryptedPayload(value: unknown): value is EncryptedPayload {
  return (
    Boolean(value) &&
    typeof (value as EncryptedPayload).iv === 'string' &&
    typeof (value as EncryptedPayload).data === 'string'
  );
}

function isVaultSecretRecord(value: unknown): value is VaultSecretRecord {
  if (!value || typeof value !== 'object') return false;
  const record = value as Partial<VaultSecretRecord>;
  return (
    typeof record.id === 'string' &&
    typeof record.label === 'string' &&
    typeof record.category === 'string' &&
    (VAULT_CATEGORIES as readonly string[]).includes(record.category) &&
    typeof record.createdAt === 'string' &&
    typeof record.updatedAt === 'string' &&
    isEncryptedPayload(record.cipher)
  );
}

function parseVault(raw: string): VaultFile | null {
  try {
    const parsed = JSON.parse(raw) as Partial<VaultFile> | null;
    if (!parsed || parsed.version !== 1) return null;
    if (!parsed.kdf || typeof parsed.kdf.salt !== 'string' || typeof parsed.kdf.iterations !== 'number') {
      return null;
    }
    if (!isEncryptedPayload(parsed.verifier)) return null;
    if (!Array.isArray(parsed.secrets)) return null;
    return {
      version: 1,
      createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : nowIso(),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : nowIso(),
      kdf: {
        name: VAULT_KDF.name,
        hash: VAULT_KDF.hash,
        iterations: parsed.kdf.iterations,
        salt: parsed.kdf.salt,
      },
      verifier: parsed.verifier,
      secrets: parsed.secrets.filter(isVaultSecretRecord),
    };
  } catch {
    return null;
  }
}

function toMetadata(record: VaultSecretRecord): VaultSecretMetadata {
  return {
    id: record.id,
    label: record.label,
    category: record.category,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export interface VaultRepository {
  storageAvailable(): boolean;
  exists(): boolean;
  isUnlocked(): boolean;
  describe(): VaultDescription | null;
  create(passphrase: string): Promise<void>;
  unlock(passphrase: string): Promise<void>;
  lock(): void;
  addSecret(input: VaultSecretInput): Promise<VaultSecretMetadata>;
  listSecrets(): VaultSecretMetadata[];
  revealSecret(id: string): Promise<VaultSecretPayload>;
  removeSecret(id: string): Promise<void>;
  reset(): void;
}

export function createVaultRepository(
  storage: KeyValueStorage | null = resolveStorage(),
): VaultRepository {
  let sessionKey: CryptoKey | null = null;

  function readFile(): VaultFile | null {
    if (!storage) return null;
    try {
      const raw = storage.getItem(VAULT_STORAGE_KEY);
      if (!raw) return null;
      return parseVault(raw);
    } catch {
      return null;
    }
  }

  function writeFile(file: VaultFile): void {
    if (!storage) throw new VaultError('unavailable', 'Armazenamento local indisponível.');
    try {
      storage.setItem(VAULT_STORAGE_KEY, JSON.stringify(file));
    } catch {
      throw new VaultError('unavailable', 'Não foi possível gravar o cofre no navegador.');
    }
  }

  function requireFile(): VaultFile {
    const file = readFile();
    if (!file) throw new VaultError('corrupt', 'Cofre local ausente ou corrompido.');
    return file;
  }

  function requireUnlocked(): CryptoKey {
    if (!sessionKey) throw new VaultError('locked', 'Desbloqueie o cofre para continuar.');
    return sessionKey;
  }

  return {
    storageAvailable() {
      return Boolean(storage);
    },

    exists() {
      return readFile() !== null;
    },

    isUnlocked() {
      return sessionKey !== null;
    },

    describe() {
      const file = readFile();
      if (!file) return null;
      return {
        createdAt: file.createdAt,
        updatedAt: file.updatedAt,
        iterations: file.kdf.iterations,
        secretCount: file.secrets.length,
      };
    },

    async create(passphrase) {
      if (!storage) throw new VaultError('unavailable', 'Armazenamento local indisponível.');
      if (readFile()) throw new VaultError('already-exists', 'Já existe um cofre local neste navegador.');
      if (passphrase.length < MIN_PASSPHRASE_LENGTH) {
        throw new VaultError(
          'weak-passphrase',
          `A frase secreta precisa de pelo menos ${MIN_PASSPHRASE_LENGTH} caracteres.`,
        );
      }

      const salt = randomBase64(VAULT_KDF.saltBytes);
      const key = await deriveVaultKey(passphrase, salt);
      const verifier = await createVaultVerifier(key);
      const timestamp = nowIso();
      writeFile({
        version: 1,
        createdAt: timestamp,
        updatedAt: timestamp,
        kdf: {
          name: VAULT_KDF.name,
          hash: VAULT_KDF.hash,
          iterations: VAULT_KDF.iterations,
          salt,
        },
        verifier,
        secrets: [],
      });
      sessionKey = key;
    },

    async unlock(passphrase) {
      const file = requireFile();
      const key = await deriveVaultKey(passphrase, file.kdf.salt, file.kdf.iterations);
      const valid = await verifyVaultKey(key, file.verifier);
      if (!valid) {
        throw new VaultError('invalid-passphrase', 'Frase secreta incorreta para este cofre.');
      }
      sessionKey = key;
    },

    lock() {
      sessionKey = null;
    },

    async addSecret(input) {
      const key = requireUnlocked();
      const label = input.label.trim();
      const value = input.value;
      if (!label || !value) {
        throw new VaultError('invalid-input', 'Informe um rótulo e um valor para o segredo.');
      }

      const file = requireFile();
      const timestamp = nowIso();
      const payload: VaultSecretPayload = { value };
      const username = input.username?.trim();
      const note = input.note?.trim();
      if (username) payload.username = username;
      if (note) payload.note = note;

      const cipher = await encryptText(key, JSON.stringify(payload));
      const record: VaultSecretRecord = {
        id: createSecretId(),
        label: label.slice(0, 80),
        category: input.category,
        createdAt: timestamp,
        updatedAt: timestamp,
        cipher,
      };

      file.secrets.push(record);
      file.updatedAt = timestamp;
      writeFile(file);
      return toMetadata(record);
    },

    listSecrets() {
      const file = readFile();
      if (!file) return [];
      return file.secrets
        .map(toMetadata)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },

    async revealSecret(id) {
      const key = requireUnlocked();
      const file = requireFile();
      const record = file.secrets.find((item) => item.id === id);
      if (!record) throw new VaultError('not-found', 'Segredo não encontrado no cofre.');

      try {
        const parsed = JSON.parse(await decryptText(key, record.cipher)) as Partial<VaultSecretPayload>;
        if (typeof parsed.value !== 'string') {
          throw new VaultError('corrupt', 'Conteúdo do segredo inválido.');
        }
        return {
          value: parsed.value,
          ...(typeof parsed.username === 'string' ? { username: parsed.username } : {}),
          ...(typeof parsed.note === 'string' ? { note: parsed.note } : {}),
        };
      } catch (error) {
        if (error instanceof VaultError) throw error;
        throw new VaultError('corrupt', 'Não foi possível decifrar o segredo.');
      }
    },

    async removeSecret(id) {
      requireUnlocked();
      const file = requireFile();
      const before = file.secrets.length;
      file.secrets = file.secrets.filter((item) => item.id !== id);
      if (file.secrets.length === before) {
        throw new VaultError('not-found', 'Segredo não encontrado no cofre.');
      }
      file.updatedAt = nowIso();
      writeFile(file);
    },

    reset() {
      if (storage) {
        try {
          storage.removeItem(VAULT_STORAGE_KEY);
        } catch {
          // Sem storage não há o que apagar.
        }
      }
      sessionKey = null;
    },
  };
}

export const vaultRepository = createVaultRepository();
