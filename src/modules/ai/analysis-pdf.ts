// Exportação demonstrativa da análise do atendimento em PDF.
// O carimbo "Produzido por culturali.org" é visual. Não há certificado,
// chave privada, ICP-Brasil nem assinatura criptográfica neste protótipo.

import { formatExpiry, formatFileSize, type DocumentMetadata } from './uploads';

const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;
const MARGIN_X = 56;
const TOP_Y = 786;
const BOTTOM_Y = 64;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

const COLOR_INK = '0.07 0.11 0.17';
const COLOR_MUTED = '0.38 0.43 0.5';
const COLOR_GOLD = '0.62 0.48 0.2';

const CHAR_REPLACEMENTS: Record<string, string> = {
  '—': '-',
  '–': '-',
  '“': '"',
  '”': '"',
  '‘': "'",
  '’': "'",
  '…': '...',
  '•': '-',
  '→': '->',
  '←': '<-',
  '≤': '<=',
  '≥': '>=',
  ' ': ' ',
};

export interface AnalysisPdfMessage {
  role: 'user' | 'assistant';
  text: string;
  createdAt?: string;
  attachments?: DocumentMetadata[];
}

export interface AnalysisPdfInput {
  title?: string;
  generatedAt?: string;
  messages: AnalysisPdfMessage[];
  documents?: DocumentMetadata[];
}

interface LineOptions {
  size?: number;
  bold?: boolean;
  color?: string;
  leading?: number;
  gapBefore?: number;
}

function escapePdfText(value: string): string {
  let normalized = '';
  for (const char of value.replace(/\r\n?/g, '\n')) {
    const replacement = CHAR_REPLACEMENTS[char];
    if (replacement !== undefined) {
      normalized += replacement;
      continue;
    }
    const code = char.codePointAt(0) ?? 63;
    normalized += code <= 255 ? char : '?';
  }
  return normalized.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function latin1Bytes(value: string): Uint8Array {
  const bytes = new Uint8Array(value.length);
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    bytes[index] = code <= 255 ? code : 63;
  }
  return bytes;
}

function textCommand(text: string, y: number, options: LineOptions = {}): string {
  const size = options.size ?? 10;
  const font = options.bold ? 'F2' : 'F1';
  const color = options.color ?? COLOR_INK;
  return `BT /${font} ${size} Tf ${color} rg 1 0 0 1 ${MARGIN_X} ${y.toFixed(2)} Tm (${escapePdfText(text)}) Tj ET`;
}

function absoluteCommand(text: string, x: number, y: number, size: number, color: string, bold = false): string {
  return `BT /${bold ? 'F2' : 'F1'} ${size} Tf ${color} rg 1 0 0 1 ${x} ${y} Tm (${escapePdfText(text)}) Tj ET`;
}

function wrapText(text: string, size: number): string[] {
  const maxChars = Math.max(20, Math.floor(CONTENT_WIDTH / (size * 0.5)));
  const lines: string[] = [];
  for (const rawLine of text.split('\n')) {
    const words = rawLine.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length > maxChars && current) {
        lines.push(current);
        current = word;
      } else if (candidate.length > maxChars) {
        let rest = candidate;
        while (rest.length > maxChars) {
          lines.push(rest.slice(0, maxChars));
          rest = rest.slice(maxChars);
        }
        current = rest;
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);
  }
  return lines.length ? lines : [''];
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function pdfDate(value: string): string {
  const date = new Date(value);
  const safe = Number.isNaN(date.getTime()) ? new Date() : date;
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${safe.getFullYear()}${pad(safe.getMonth() + 1)}${pad(safe.getDate())}${pad(safe.getHours())}${pad(safe.getMinutes())}${pad(safe.getSeconds())}`;
}

async function sha256Hex(value: string): Promise<string | null> {
  try {
    if (globalThis.crypto?.subtle) {
      const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
      return Array.from(new Uint8Array(digest))
        .map((byte) => byte.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    return null;
  }
  return null;
}

class PdfPageBuilder {
  private pages: string[][] = [[]];
  private y = TOP_Y;

  private get current(): string[] {
    return this.pages[this.pages.length - 1];
  }

  private newPage(): void {
    this.pages.push([]);
    this.y = TOP_Y;
  }

  private ensureSpace(height: number): void {
    if (this.y - height < BOTTOM_Y) this.newPage();
  }

  gap(height: number): void {
    this.y -= height;
  }

  rule(): void {
    this.ensureSpace(12);
    this.y -= 10;
    this.current.push(
      `0.5 w ${COLOR_GOLD} RG ${MARGIN_X} ${this.y.toFixed(2)} m ${PAGE_WIDTH - MARGIN_X} ${this.y.toFixed(2)} l S`,
    );
    this.y -= 6;
  }

  write(text: string, options: LineOptions = {}): void {
    const size = options.size ?? 10;
    const leading = options.leading ?? Math.round(size * 1.45);
    if (options.gapBefore) this.gap(options.gapBefore);

    const lines = wrapText(text, size);
    for (const line of lines) {
      this.ensureSpace(leading);
      this.y -= leading;
      this.current.push(textCommand(line, this.y, { ...options, size }));
    }
  }

  signature(hash: string | null, input: AnalysisPdfInput, generatedAt: string, documents: DocumentMetadata[]): void {
    const reserve = 130;
    this.ensureSpace(reserve);
    this.gap(8);
    this.rule();
    this.write('ASSINATURA DE ORIGEM', { size: 10, bold: true, color: COLOR_GOLD, leading: 14 });
    this.write('Produzido por culturali.org', { size: 13, bold: true, leading: 18 });
    this.write(`Documento: ${input.title ?? 'Análise do atendimento Chiquitinho'}`, { size: 9, color: COLOR_MUTED });
    this.write(`Emissão: ${formatDateTime(generatedAt)}`, { size: 9, color: COLOR_MUTED });
    this.write(`Documentos vinculados: ${documents.length}`, { size: 9, color: COLOR_MUTED });
    this.write(
      hash
        ? `Código de integridade (SHA-256): ${hash}`
        : 'Código de integridade: indisponível neste ambiente.',
      { size: 8, color: COLOR_MUTED },
    );
    this.gap(4);
    this.write(
      'Assinatura demonstrativa: não substitui certificado digital ICP-Brasil e não tem validade jurídica.',
      { size: 8, color: COLOR_MUTED },
    );
  }

  finish(): string[] {
    const total = this.pages.length;
    this.pages.forEach((page, index) => {
      page.push(absoluteCommand('culturali.org', MARGIN_X, 36, 8, COLOR_GOLD, true));
      page.push(absoluteCommand('Atendimento Chiquitinho · demonstração', MARGIN_X + 82, 36, 8, COLOR_MUTED));
      page.push(absoluteCommand(`Página ${index + 1} de ${total}`, PAGE_WIDTH - MARGIN_X - 62, 36, 8, COLOR_MUTED));
    });
    return this.pages.map((page) => page.join('\n'));
  }
}

function collectDocuments(input: AnalysisPdfInput): DocumentMetadata[] {
  const map = new Map<string, DocumentMetadata>();
  for (const document of input.documents ?? []) map.set(document.id, document);
  for (const message of input.messages) {
    for (const document of message.attachments ?? []) map.set(document.id, document);
  }
  return Array.from(map.values());
}

function buildPages(input: AnalysisPdfInput, generatedAt: string, hash: string | null): string[] {
  const documents = collectDocuments(input);
  const builder = new PdfPageBuilder();

  builder.write(input.title ?? 'Análise do atendimento Chiquitinho', {
    size: 20,
    bold: true,
    leading: 26,
  });
  builder.write('Atendimento cultural demonstrativo · Chiquitinho', {
    size: 10,
    color: COLOR_GOLD,
    leading: 16,
  });
  builder.write(`Emitido em ${formatDateTime(generatedAt)} por culturali.org`, {
    size: 9,
    color: COLOR_MUTED,
    leading: 14,
  });
  builder.gap(6);
  builder.rule();

  if (documents.length > 0) {
    builder.write('DOCUMENTOS NO REPOSITÓRIO TEMPORÁRIO', {
      size: 10,
      bold: true,
      color: COLOR_GOLD,
      gapBefore: 8,
    });
    for (const document of documents) {
      const kind = document.kind === 'pdf' ? 'PDF' : 'Imagem';
      builder.write(
        `- ${document.name} · ${kind} · ${formatFileSize(document.size)} · expira em ${formatExpiry(document.expiresAt)}`,
        { size: 9, color: COLOR_INK, leading: 13 },
      );
    }
  }

  builder.write('CONVERSA E ANÁLISE', { size: 10, bold: true, color: COLOR_GOLD, gapBefore: 12 });

  if (input.messages.length === 0) {
    builder.write('Nenhuma mensagem registrada nesta sessão.', { size: 10, color: COLOR_MUTED });
  }

  for (const message of input.messages) {
    const label = message.role === 'user' ? 'Pessoa atendida' : 'Chiquitinho';
    const time = message.createdAt ? ` · ${formatDateTime(message.createdAt)}` : '';
    builder.write(`${label}${time}`, {
      size: 9,
      bold: true,
      color: message.role === 'assistant' ? COLOR_GOLD : COLOR_INK,
      gapBefore: 8,
    });
    builder.write(message.text || '(sem texto)', { size: 10, leading: 15 });
    for (const document of message.attachments ?? []) {
      builder.write(
        `Anexo: ${document.name} · ${formatFileSize(document.size)} · expira em ${formatExpiry(document.expiresAt)}`,
        { size: 8, color: COLOR_MUTED, leading: 12 },
      );
    }
  }

  builder.gap(10);
  builder.write(
    'Aviso: as respostas são determinísticas e não substituem revisão humana. Nenhum modelo de IA foi consultado.',
    { size: 9, color: COLOR_MUTED, gapBefore: 8 },
  );

  builder.signature(hash, input, generatedAt, documents);
  return builder.finish();
}

export async function buildAnalysisPdfBlob(input: AnalysisPdfInput): Promise<Blob> {
  const generatedAt = input.generatedAt ?? new Date().toISOString();
  const documents = collectDocuments(input);
  const hash = await sha256Hex(
    JSON.stringify({
      title: input.title ?? 'Análise do atendimento Chiquitinho',
      generatedAt,
      messages: input.messages.map((message) => ({
        role: message.role,
        text: message.text,
        createdAt: message.createdAt ?? null,
        attachments: (message.attachments ?? []).map((document) => ({
          name: document.name,
          size: document.size,
          expiresAt: document.expiresAt,
        })),
      })),
      documents: documents.map((document) => ({
        name: document.name,
        size: document.size,
        expiresAt: document.expiresAt,
      })),
    }),
  );

  const pages = buildPages(input, generatedAt, hash);
  const pageCount = pages.length;
  const fontRegular = 3 + pageCount * 2;
  const fontBold = fontRegular + 1;
  const infoObject = fontBold + 1;

  const objects: string[] = [];
  objects[0] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[1] = `<< /Type /Pages /Kids [${pages
    .map((_, index) => `${3 + index * 2} 0 R`)
    .join(' ')}] /Count ${pageCount} >>`;

  pages.forEach((content, index) => {
    const pageObject = 3 + index * 2;
    const contentObject = pageObject + 1;
    objects[pageObject - 1] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] ` +
      `/Resources << /Font << /F1 ${fontRegular} 0 R /F2 ${fontBold} 0 R >> >> ` +
      `/Contents ${contentObject} 0 R >>`;
    objects[contentObject - 1] = `<< /Length ${content.length} >>\nstream\n${content}\nendstream`;
  });

  objects[fontRegular - 1] =
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objects[fontBold - 1] =
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  objects[infoObject - 1] =
    `<< /Title (${escapePdfText(input.title ?? 'Análise do atendimento Chiquitinho')}) ` +
    `/Author (${escapePdfText('culturali.org')}) ` +
    `/Creator (${escapePdfText('Culturali — atendimento Chiquitinho')}) ` +
    `/CreationDate (D:${pdfDate(generatedAt)}) >>`;

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  objects.forEach((body, index) => {
    offsets[index] = pdf.length;
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach((offset) => {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info ${infoObject} 0 R >>\n`;
  pdf += `startxref\n${xrefStart}\n%%EOF\n`;

  return new Blob([latin1Bytes(pdf) as unknown as BlobPart], { type: 'application/pdf' });
}

export function createAnalysisPdfFilename(input: AnalysisPdfInput, date = new Date()): string {
  const slug = (input.title ?? 'analise-atendimento-chiquitinho')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  const stamp = date.toISOString().slice(0, 10);
  return `${slug || 'analise-atendimento-chiquitinho'}-${stamp}.pdf`;
}

export async function downloadAnalysisPdf(input: AnalysisPdfInput): Promise<void> {
  if (typeof document === 'undefined' || typeof URL.createObjectURL !== 'function') {
    throw new Error('Exportação de PDF indisponível neste ambiente.');
  }
  const blob = await buildAnalysisPdfBlob(input);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = createAnalysisPdfFilename(input);
  anchor.click();
  URL.revokeObjectURL(url);
}
