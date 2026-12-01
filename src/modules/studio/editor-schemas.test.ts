// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createBlock } from './editor-catalog';
import { createStarterDocument } from './editor-defaults';
import { createCmsExportJson, toCmsPage } from './editor-export';
import { validateEditorBlock, validateEditorDocument } from './editor-schemas';
import { readEditorDraft, EDITOR_STORAGE_KEY, writeEditorDraft } from './editor-storage';
import { safeHref, safeImageSrc } from './BlockRenderer';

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

beforeEach(() => {
  Object.defineProperty(window, 'localStorage', {
    value: createLocalStorageMock(),
    configurable: true,
    writable: true,
  });
  window.localStorage.clear();
});

afterEach(() => {
  window.localStorage.clear();
});

describe('editor-schemas', () => {
  it('valida o documento inicial e rejeita propriedades inválidas', () => {
    const document = createStarterDocument();
    const validated = validateEditorDocument(document);
    expect(validated.blocks).toHaveLength(3);
    expect(validated.title).toBe('Circulação Cultural 2026');

    const invalid = createBlock('heading', { text: '' });
    expect(() => validateEditorBlock(invalid)).toThrow();
  });

  it('rejeita documento sem versão ou com bloco desconhecido', () => {
    expect(() => validateEditorDocument({ title: 'x' })).toThrow();
    const document = createStarterDocument();
    expect(() =>
      validateEditorDocument({
        ...document,
        blocks: [{ id: 'x', type: 'inexistente', props: {} }],
      }),
    ).toThrow();
  });
});

describe('editor-storage', () => {
  it('grava e relê o rascunho validado', () => {
    const document = createStarterDocument();
    writeEditorDraft(document);
    expect(window.localStorage.getItem(EDITOR_STORAGE_KEY)).toContain(document.title);

    const restored = readEditorDraft();
    expect(restored?.id).toBe(document.id);
    expect(restored?.blocks).toHaveLength(3);
  });

  it('ignora storage corrompido', () => {
    window.localStorage.setItem(EDITOR_STORAGE_KEY, '{invalido');
    expect(readEditorDraft()).toBeNull();

    window.localStorage.setItem(EDITOR_STORAGE_KEY, JSON.stringify({ schemaVersion: 99 }));
    expect(readEditorDraft()).toBeNull();
  });
});

describe('editor-export', () => {
  it('exporta para o contrato CMS como rascunho validado', () => {
    const document = createStarterDocument();
    const page = toCmsPage(document);
    expect(page.status).toBe('DRAFT');
    expect(page.seo.noindex).toBe(true);
    expect(page.blocks[0].type).toBe('container');

    const json = createCmsExportJson(document);
    const parsed = JSON.parse(json) as { status: string; seo: { noindex: boolean } };
    expect(parsed.status).toBe('DRAFT');
    expect(parsed.seo.noindex).toBe(true);
  });
});

describe('sanitização de URLs', () => {
  it('bloqueia esquemas perigosos e aceita https/mailto', () => {
    expect(safeHref('https://culturali.example/agenda')).toBe('https://culturali.example/agenda');
    expect(safeHref('mailto:contato@culturali.example')).toBe('mailto:contato@culturali.example');
    expect(safeHref('javascript:alert(1)')).toBe('#');
    expect(safeHref('data:text/html,<script>alert(1)</script>')).toBe('#');
    expect(safeImageSrc('http://culturali.example/a.png')).toBe('');
    expect(safeImageSrc('https://culturali.example/a.png')).toBe('https://culturali.example/a.png');
    expect(safeImageSrc('data:image/svg+xml,%3Csvg%2F%3E')).toBe('data:image/svg+xml,%3Csvg%2F%3E');
  });
});
