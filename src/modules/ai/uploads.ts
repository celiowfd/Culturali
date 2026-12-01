// Política de anexos do atendimento Chiquitinho.
// Validação local demonstrativa: nada é enviado a servidor, BFF ou modelo de IA.

export const UPLOAD_MAX_BYTES = 10 * 1024 * 1024;
export const UPLOAD_RETENTION_DAYS = 10;

export const UPLOAD_ACCEPTED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.pdf'] as const;
export const UPLOAD_ACCEPT_ATTRIBUTE = UPLOAD_ACCEPTED_EXTENSIONS.join(',');

export type UploadKind = 'image' | 'pdf';

const EXTENSION_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
};

const ALLOWED_MIME = new Set(Object.values(EXTENSION_MIME));

export interface FileDescriptor {
  name: string;
  size: number;
  type: string;
}

export interface DocumentMetadata {
  id: string;
  name: string;
  size: number;
  mime: string;
  kind: UploadKind;
  addedAt: string;
  expiresAt: string;
}

export type UploadRejectionCode = 'empty-name' | 'empty-file' | 'type' | 'mime-mismatch' | 'size';

export type UploadValidation =
  | { ok: true; kind: UploadKind; mime: string; extension: string }
  | { ok: false; code: UploadRejectionCode; message: string };

function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot >= 0 ? name.slice(dot).toLowerCase() : '';
}

export function validateUploadCandidate(file: FileDescriptor): UploadValidation {
  const name = file.name.trim();
  if (!name) {
    return { ok: false, code: 'empty-name', message: 'O arquivo precisa ter um nome válido.' };
  }

  const extension = extensionOf(name);
  const expectedMime = EXTENSION_MIME[extension];
  if (!expectedMime) {
    return {
      ok: false,
      code: 'type',
      message: 'Formato não aceito. Envie apenas JPG, PNG ou PDF.',
    };
  }

  const informedMime = file.type.trim().toLowerCase();
  if (informedMime && !ALLOWED_MIME.has(informedMime)) {
    return {
      ok: false,
      code: 'type',
      message: 'Tipo de arquivo não aceito. Envie apenas JPG, PNG ou PDF.',
    };
  }
  if (informedMime && informedMime !== expectedMime) {
    return {
      ok: false,
      code: 'mime-mismatch',
      message: 'A extensão e o tipo do arquivo não correspondem.',
    };
  }

  if (!Number.isFinite(file.size) || file.size <= 0) {
    return { ok: false, code: 'empty-file', message: 'O arquivo está vazio.' };
  }
  if (file.size > UPLOAD_MAX_BYTES) {
    return {
      ok: false,
      code: 'size',
      message: 'Arquivo acima de 10 MB. Reduza o tamanho e tente novamente.',
    };
  }

  return {
    ok: true,
    kind: expectedMime === 'application/pdf' ? 'pdf' : 'image',
    mime: expectedMime,
    extension: extension === '.jpeg' ? '.jpg' : extension,
  };
}

export function createDocumentId(): string {
  const random =
    typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function'
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `doc-${random}`.slice(0, 64);
}

export function computeExpiresAt(addedAt: string | Date, days = UPLOAD_RETENTION_DAYS): string {
  const start = addedAt instanceof Date ? addedAt : new Date(addedAt);
  const base = Number.isNaN(start.getTime()) ? new Date() : start;
  return new Date(base.getTime() + days * 24 * 60 * 60 * 1000).toISOString();
}

export function isDocumentExpired(expiresAt: string, now = Date.now()): boolean {
  const expiry = new Date(expiresAt).getTime();
  return !Number.isFinite(expiry) || expiry <= now;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    const kb = Math.max(1, Math.round(bytes / 1024));
    return `${kb} KB`;
  }
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(mb >= 10 ? 0 : 1).replace('.', ',')} MB`;
}

export function formatExpiry(expiresAt: string): string {
  const date = new Date(expiresAt);
  if (Number.isNaN(date.getTime())) return 'data indisponível';
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function createDocumentMetadata(file: FileDescriptor, validation: Extract<UploadValidation, { ok: true }>, now = new Date()): DocumentMetadata {
  const addedAt = now.toISOString();
  return {
    id: createDocumentId(),
    name: file.name.trim().slice(0, 180),
    size: file.size,
    mime: validation.mime,
    kind: validation.kind,
    addedAt,
    expiresAt: computeExpiresAt(addedAt),
  };
}
