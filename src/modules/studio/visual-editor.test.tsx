// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { VisualEditorPage } from './VisualEditorPage';
import { EDITOR_STORAGE_KEY } from './editor-storage';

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
  cleanup();
  window.localStorage.clear();
});

function renderEditor() {
  return render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <VisualEditorPage />
    </MemoryRouter>,
  );
}

describe('editor visual', () => {
  it('abre com o modelo de exemplo e adiciona bloco pela paleta', () => {
    const { container } = renderEditor();

    const headerTitle = document.querySelector('input[aria-label="Título do documento"]') as HTMLInputElement;
    expect(headerTitle.value).toBe('Circulação Cultural 2026');
    expect(container.querySelectorAll('[data-block-id]').length).toBeGreaterThan(10);

    const before = container.querySelectorAll('[data-block-id]').length;
    fireEvent.click(screen.getByTitle('Arraste ou clique para adicionar Título'));
    const after = container.querySelectorAll('[data-block-id]').length;

    expect(after).toBe(before + 1);
    expect(window.localStorage.getItem(EDITOR_STORAGE_KEY)).toContain('"type":"heading"');
  });

  it('alterna o modo de visualização e oculta a paleta', () => {
    renderEditor();

    const palette = screen.getByTitle('Arraste ou clique para adicionar Container');
    expect(palette).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /visualizar/i }));

    expect(screen.queryByTitle('Arraste ou clique para adicionar Container')).toBeNull();
    expect(screen.getByText(/modo visualização/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /voltar ao editor/i })).toBeTruthy();
  });

  it('seleciona bloco pela estrutura e edita o título pelo inspector', () => {
    const { container } = renderEditor();

    fireEvent.click(screen.getByRole('button', { name: /estrutura/i }));
    const firstHeading = screen.getByRole('treeitem', { name: /Título.*Palco & Fomento/i });
    fireEvent.click(firstHeading.querySelector('button') as HTMLButtonElement);

    const titleField = screen.getByLabelText('Texto') as HTMLTextAreaElement;
    expect(titleField.value).toBe('Palco & Fomento');

    fireEvent.change(titleField, { target: { value: 'Palco & Fomento editado' } });
    expect(container.querySelector('[data-block-type="heading"]')?.textContent).toContain('Palco & Fomento editado');
  });
});
