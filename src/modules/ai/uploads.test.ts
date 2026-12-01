import { describe, expect, it } from 'vitest';
import {
  UPLOAD_MAX_BYTES,
  UPLOAD_RETENTION_DAYS,
  computeExpiresAt,
  createDocumentMetadata,
  formatExpiry,
  formatFileSize,
  isDocumentExpired,
  validateUploadCandidate,
} from './uploads';

describe('uploads', () => {
  it('aceita JPG, PNG e PDF até 10 MB', () => {
    expect(validateUploadCandidate({ name: 'foto.jpg', size: 1_500_000, type: 'image/jpeg' })).toMatchObject({
      ok: true,
      kind: 'image',
      mime: 'image/jpeg',
    });
    expect(validateUploadCandidate({ name: 'foto.PNG', size: 2048, type: '' })).toMatchObject({
      ok: true,
      kind: 'image',
      mime: 'image/png',
    });
    expect(validateUploadCandidate({ name: 'edital.pdf', size: UPLOAD_MAX_BYTES, type: 'application/pdf' })).toMatchObject({
      ok: true,
      kind: 'pdf',
      mime: 'application/pdf',
    });
  });

  it('rejeita formatos fora da política', () => {
    expect(validateUploadCandidate({ name: 'animacao.gif', size: 10, type: 'image/gif' })).toMatchObject({
      ok: false,
      code: 'type',
    });
    expect(validateUploadCandidate({ name: 'vetor.svg', size: 10, type: 'image/svg+xml' })).toMatchObject({
      ok: false,
      code: 'type',
    });
    expect(validateUploadCandidate({ name: 'script.exe', size: 10, type: 'application/octet-stream' })).toMatchObject({
      ok: false,
      code: 'type',
    });
    expect(validateUploadCandidate({ name: 'sem-extensao', size: 10, type: 'image/png' })).toMatchObject({
      ok: false,
      code: 'type',
    });
  });

  it('rejeita extensão e MIME divergentes, arquivo vazio e acima de 10 MB', () => {
    expect(validateUploadCandidate({ name: 'falso.pdf', size: 10, type: 'image/png' })).toMatchObject({
      ok: false,
      code: 'mime-mismatch',
    });
    expect(validateUploadCandidate({ name: 'vazio.pdf', size: 0, type: 'application/pdf' })).toMatchObject({
      ok: false,
      code: 'empty-file',
    });
    expect(
      validateUploadCandidate({ name: 'grande.pdf', size: UPLOAD_MAX_BYTES + 1, type: 'application/pdf' }),
    ).toMatchObject({ ok: false, code: 'size' });
  });

  it('calcula retenção de exatamente 10 dias', () => {
    const addedAt = '2026-12-01T12:00:00.000Z';
    expect(UPLOAD_RETENTION_DAYS).toBe(10);
    expect(computeExpiresAt(addedAt)).toBe('2026-12-11T12:00:00.000Z');
    expect(isDocumentExpired('2026-12-11T12:00:00.000Z', Date.parse('2026-12-11T11:59:59.000Z'))).toBe(false);
    expect(isDocumentExpired('2026-12-11T12:00:00.000Z', Date.parse('2026-12-11T12:00:00.000Z'))).toBe(true);
  });

  it('formata tamanho, validade e metadados do documento', () => {
    expect(formatFileSize(900)).toBe('1 KB');
    expect(formatFileSize(2 * 1024 * 1024)).toBe('2,0 MB');
    expect(formatFileSize(10 * 1024 * 1024)).toBe('10 MB');
    expect(formatExpiry('2026-12-11T12:00:00.000Z')).toMatch(/^11\/12\/2026$/);

    const validation = validateUploadCandidate({ name: 'edital.pdf', size: 1024, type: 'application/pdf' });
    if (!validation.ok) throw new Error('arquivo deveria ser válido');
    const metadata = createDocumentMetadata(
      { name: 'edital.pdf', size: 1024, type: 'application/pdf' },
      validation,
      new Date('2026-12-01T12:00:00.000Z'),
    );
    expect(metadata.kind).toBe('pdf');
    expect(metadata.expiresAt).toBe('2026-12-11T12:00:00.000Z');
    expect(metadata.id.startsWith('doc-')).toBe(true);
  });
});
