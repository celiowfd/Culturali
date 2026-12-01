// Helpers de apresentação do cofre e da auditoria.

import { formatExpiry } from '@/modules/ai/uploads';

export function maskSecretValue(value: string): string {
  return value ? '••••••••••' : '(vazio)';
}

export function formatAutoLock(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function formatSecurityTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function shortHash(hash: string, size = 14): string {
  if (hash.length <= size) return hash;
  return `${hash.slice(0, size)}…`;
}

export function formatVaultDate(value: string): string {
  return formatExpiry(value);
}
