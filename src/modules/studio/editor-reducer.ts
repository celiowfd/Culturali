import type { EditorBlock, EditorDocument } from './editor-types';
import {
  duplicateBlockInTree,
  findBlock,
  insertBlockAt,
  moveBlockInTree,
  removeBlockById,
  updateBlockProps,
} from './editor-tree';

const HISTORY_LIMIT = 50;

export interface EditorState {
  past: EditorDocument[];
  present: EditorDocument;
  future: EditorDocument[];
  selectedId: string | null;
}

export type EditorAction =
  | { type: 'insert'; parentId: string | null; index: number; block: EditorBlock }
  | { type: 'move'; id: string; parentId: string | null; index: number }
  | { type: 'update'; id: string; props: Record<string, unknown> }
  | { type: 'remove'; id: string }
  | { type: 'duplicate'; id: string; newId?: string }
  | { type: 'select'; id: string | null }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'replace'; document: EditorDocument }
  | { type: 'rename'; title: string };

export function createEditorState(document: EditorDocument): EditorState {
  return { past: [], present: document, future: [], selectedId: null };
}

function selectionExists(document: EditorDocument, id: string | null): string | null {
  return id && findBlock(document.blocks, id) ? id : null;
}

function commit(state: EditorState, document: EditorDocument, selectedId = state.selectedId): EditorState {
  const next: EditorDocument = { ...document, updatedAt: new Date().toISOString() };
  return {
    past: [...state.past.slice(-(HISTORY_LIMIT - 1)), state.present],
    present: next,
    future: [],
    selectedId: selectionExists(next, selectedId),
  };
}

export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case 'insert': {
      const blocks = insertBlockAt(state.present.blocks, action.parentId, action.index, action.block);
      return commit(state, { ...state.present, blocks }, action.block.id);
    }
    case 'move': {
      const blocks = moveBlockInTree(state.present.blocks, action.id, action.parentId, action.index);
      if (blocks === state.present.blocks) return state;
      return commit(state, { ...state.present, blocks }, action.id);
    }
    case 'update': {
      const blocks = updateBlockProps(state.present.blocks, action.id, action.props);
      return commit(state, { ...state.present, blocks }, action.id);
    }
    case 'remove': {
      const result = removeBlockById(state.present.blocks, action.id);
      if (!result.removed) return state;
      return commit(state, { ...state.present, blocks: result.blocks }, null);
    }
    case 'duplicate': {
      const result = duplicateBlockInTree(state.present.blocks, action.id, action.newId);
      if (!result.newBlock) return state;
      return commit(state, { ...state.present, blocks: result.blocks }, result.newBlock.id);
    }
    case 'select':
      return { ...state, selectedId: selectionExists(state.present, action.id) };
    case 'rename':
      return commit(state, { ...state.present, title: action.title });
    case 'replace':
      return createEditorState(action.document);
    case 'undo': {
      const previous = state.past[state.past.length - 1];
      if (!previous) return state;
      return {
        past: state.past.slice(0, -1),
        present: previous,
        future: [state.present, ...state.future].slice(0, HISTORY_LIMIT),
        selectedId: selectionExists(previous, state.selectedId),
      };
    }
    case 'redo': {
      const next = state.future[0];
      if (!next) return state;
      return {
        past: [...state.past.slice(-(HISTORY_LIMIT - 1)), state.present],
        present: next,
        future: state.future.slice(1),
        selectedId: selectionExists(next, state.selectedId),
      };
    }
    default:
      return state;
  }
}
