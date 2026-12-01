import { describe, expect, it } from 'vitest';
import { createBlock } from './editor-catalog';
import { createEmptyDocument } from './editor-defaults';
import { createEditorState, editorReducer, type EditorState } from './editor-reducer';

function firstBlock(state: EditorState) {
  return state.present.blocks[0];
}

describe('editor-reducer', () => {
  it('insere, seleciona e permite desfazer/refazer', () => {
    const initial = createEditorState(createEmptyDocument('Teste'));
    const inserted = editorReducer(initial, {
      type: 'insert',
      parentId: null,
      index: 0,
      block: createBlock('heading', { text: 'Título' }, 'heading-1'),
    });

    expect(inserted.present.blocks).toHaveLength(1);
    expect(inserted.selectedId).toBe('heading-1');
    expect(inserted.past).toHaveLength(1);

    const undone = editorReducer(inserted, { type: 'undo' });
    expect(undone.present.blocks).toHaveLength(0);
    expect(undone.future).toHaveLength(1);
    expect(undone.selectedId).toBeNull();

    const redone = editorReducer(undone, { type: 'redo' });
    expect(redone.present.blocks).toHaveLength(1);
    // A seleção não faz parte do histórico; o bloco restaurado permanece sem seleção.
    expect(redone.selectedId).toBeNull();
  });

  it('atualiza propriedades, duplica e remove blocos', () => {
    const initial = createEditorState(createEmptyDocument('Teste'));
    const inserted = editorReducer(initial, {
      type: 'insert',
      parentId: null,
      index: 0,
      block: createBlock('paragraph', { text: 'Original' }, 'paragraph-1'),
    });

    const updated = editorReducer(inserted, {
      type: 'update',
      id: 'paragraph-1',
      props: { text: 'Atualizado' },
    });
    expect(firstBlock(updated).props.text).toBe('Atualizado');

    const duplicated = editorReducer(updated, { type: 'duplicate', id: 'paragraph-1', newId: 'paragraph-copy' });
    expect(duplicated.present.blocks).toHaveLength(2);
    expect(duplicated.present.blocks[1].id).toBe('paragraph-copy');
    expect(duplicated.selectedId).toBe('paragraph-copy');

    const removed = editorReducer(duplicated, { type: 'remove', id: 'paragraph-1' });
    expect(removed.present.blocks).toHaveLength(1);
    expect(removed.present.blocks[0].id).toBe('paragraph-copy');
    expect(removed.selectedId).toBeNull();
  });

  it('não registra histórico quando o movimento é um no-op', () => {
    const initial = createEditorState(createEmptyDocument('Teste'));
    const inserted = editorReducer(initial, {
      type: 'insert',
      parentId: null,
      index: 0,
      block: createBlock('heading', {}, 'heading-1'),
    });

    const same = editorReducer(inserted, { type: 'move', id: 'heading-1', parentId: null, index: 0 });
    expect(same).toBe(inserted);
  });

  it('renomeia o documento e restaura histórico ao substituir', () => {
    const initial = createEditorState(createEmptyDocument('Original'));
    const renamed = editorReducer(initial, { type: 'rename', title: 'Projeto cultural' });
    expect(renamed.present.title).toBe('Projeto cultural');
    expect(renamed.past).toHaveLength(1);

    const replaced = editorReducer(renamed, { type: 'replace', document: createEmptyDocument('Novo') });
    expect(replaced.present.title).toBe('Novo');
    expect(replaced.past).toHaveLength(0);
    expect(replaced.future).toHaveLength(0);
  });

  it('ignora seleção de id inexistente', () => {
    const initial = createEditorState(createEmptyDocument('Teste'));
    const selected = editorReducer(initial, { type: 'select', id: 'nao-existe' });
    expect(selected.selectedId).toBeNull();
  });
});
