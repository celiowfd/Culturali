import { describe, expect, it } from 'vitest';
import { buildAnalysisPdfBlob, createAnalysisPdfFilename, type AnalysisPdfInput } from './analysis-pdf';
import type { DocumentMetadata } from './uploads';

const document: DocumentMetadata = {
  id: 'doc-1',
  name: 'edital.pdf',
  size: 2048,
  mime: 'application/pdf',
  kind: 'pdf',
  addedAt: '2026-12-01T12:00:00.000Z',
  expiresAt: '2026-12-11T12:00:00.000Z',
};

const input: AnalysisPdfInput = {
  title: 'Análise do atendimento Chiquitinho',
  generatedAt: '2026-12-01T12:30:00.000Z',
  messages: [
    { role: 'user', text: 'Analise o edital anexado.', createdAt: '2026-12-01T12:10:00.000Z', attachments: [document] },
    {
      role: 'assistant',
      text: 'Recebi o documento para análise demonstrativa. Nenhum modelo de IA foi consultado.',
      createdAt: '2026-12-01T12:10:01.000Z',
    },
  ],
  documents: [document],
};

describe('analysis-pdf', () => {
  it('gera um PDF válido com carimbo culturali.org', async () => {
    const blob = await buildAnalysisPdfBlob(input);
    expect(blob.type).toBe('application/pdf');
    const content = new TextDecoder('windows-1252').decode(new Uint8Array(await blob.arrayBuffer()));

    expect(content.startsWith('%PDF-1.4')).toBe(true);
    expect(content).toContain('%%EOF');
    expect(content).toContain('culturali.org');
    expect(content).toContain('ASSINATURA DE ORIGEM');
    expect(content).toContain('Assinatura demonstrativa');
    expect(content).toContain('ICP-Brasil');
    expect(content).toContain('edital.pdf');
    expect(content).toContain('Página 1 de 1');
    expect(content).toContain('Análise do atendimento Chiquitinho');
  });

  it('gera PDF mesmo sem mensagens e sem documentos', async () => {
    const blob = await buildAnalysisPdfBlob({
      title: 'Registro vazio',
      generatedAt: '2026-12-01T12:30:00.000Z',
      messages: [],
    });
    const content = new TextDecoder('windows-1252').decode(new Uint8Array(await blob.arrayBuffer()));
    expect(content).toContain('Nenhuma mensagem registrada');
    expect(content).toContain('Documentos vinculados: 0');
  });

  it('cria nome de arquivo estável e sem acentos', () => {
    expect(createAnalysisPdfFilename(input, new Date('2026-12-01T12:30:00.000Z'))).toBe(
      'analise-do-atendimento-chiquitinho-2026-12-01.pdf',
    );
  });
});
