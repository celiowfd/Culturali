// Repositório temporário local dos documentos enviados ao atendimento.
// Demonstração: os bytes ficam apenas no IndexedDB deste navegador e expiram
// após 10 dias. Não há envio para BFF, object storage, WordPress ou modelo de IA.

import {
  isDocumentExpired,
  UPLOAD_RETENTION_DAYS,
  type DocumentMetadata,
} from './uploads';

const DB_NAME = 'culturali-agent-documents';
const DB_VERSION = 1;
const STORE_NAME = 'documents';

interface StoredDocument extends DocumentMetadata {
  blob: Blob;
}

function hasIndexedDb(): boolean {
  return typeof globalThis.indexedDB !== 'undefined' && typeof globalThis.indexedDB.open === 'function';
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!hasIndexedDb()) {
      reject(new Error('IndexedDB indisponível neste ambiente.'));
      return;
    }
    const request = globalThis.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('expiresAt', 'expiresAt', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Falha ao abrir o repositório temporário.'));
  });
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Falha no repositório temporário.'));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Falha ao gravar no repositório temporário.'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Gravação cancelada no repositório temporário.'));
  });
}

function toMetadata(record: StoredDocument): DocumentMetadata {
  return {
    id: record.id,
    name: record.name,
    size: record.size,
    mime: record.mime,
    kind: record.kind,
    addedAt: record.addedAt,
    expiresAt: record.expiresAt,
  };
}

/** Salva o documento (bytes + metadados) com expiração de 10 dias. */
export async function saveTemporaryDocument(
  file: File,
  metadata: DocumentMetadata,
): Promise<DocumentMetadata> {
  const database = await openDatabase();
  try {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    const record: StoredDocument = { ...metadata, blob: file };
    transaction.objectStore(STORE_NAME).put(record);
    await transactionDone(transaction);
    return metadata;
  } finally {
    database.close();
  }
}

/** Lista os documentos ainda válidos e remove os expirados. */
export async function listTemporaryDocuments(now = Date.now()): Promise<DocumentMetadata[]> {
  if (!hasIndexedDb()) return [];
  const database = await openDatabase();
  try {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const records = await requestToPromise(store.getAll() as IDBRequest<StoredDocument[]>);
    const expired = records.filter((record) => isDocumentExpired(record.expiresAt, now));
    expired.forEach((record) => store.delete(record.id));
    await transactionDone(transaction);
    return records
      .filter((record) => !isDocumentExpired(record.expiresAt, now))
      .map(toMetadata)
      .sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  } finally {
    database.close();
  }
}

/** Remove um documento antes do prazo, se a pessoa quiser apagar o envio. */
export async function removeTemporaryDocument(id: string): Promise<void> {
  if (!hasIndexedDb()) return;
  const database = await openDatabase();
  try {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).delete(id);
    await transactionDone(transaction);
  } finally {
    database.close();
  }
}

/** Limpeza de expirados, executada ao abrir o atendimento. */
export async function purgeExpiredDocuments(now = Date.now()): Promise<number> {
  if (!hasIndexedDb()) return 0;
  const database = await openDatabase();
  try {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const records = await requestToPromise(store.getAll() as IDBRequest<StoredDocument[]>);
    const expired = records.filter((record) => isDocumentExpired(record.expiresAt, now));
    expired.forEach((record) => store.delete(record.id));
    await transactionDone(transaction);
    return expired.length;
  } finally {
    database.close();
  }
}

export function describeRetentionPolicy(): string {
  return `Repositório temporário local por ${UPLOAD_RETENTION_DAYS} dias; depois disso os documentos são removidos automaticamente.`;
}
