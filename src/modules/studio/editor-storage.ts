import type { EditorDocument } from './editor-types';
import { validateEditorDocument } from './editor-schemas';

export const EDITOR_STORAGE_KEY = 'culturali.studio.document.v1';

export function readEditorDraft(): EditorDocument | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(EDITOR_STORAGE_KEY);
    if (!raw) return null;
    return validateEditorDocument(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

export function writeEditorDraft(document: EditorDocument): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(EDITOR_STORAGE_KEY, JSON.stringify(document));
  } catch {
    // Storage cheio/indisponível não deve quebrar a edição em memória.
  }
}

export function clearEditorDraft(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(EDITOR_STORAGE_KEY);
  } catch {
    // noop
  }
}
