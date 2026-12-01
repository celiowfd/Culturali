// Modelo do editor visual nativo do Culturali Studio (CMS-03).
// Tipos puros; validação em runtime em editor-schemas.ts.

export const EDITOR_BLOCK_TYPES = [
  'container',
  'columns',
  'heading',
  'paragraph',
  'button',
  'image',
  'card',
  'stat',
  'testimonial',
  'list',
  'divider',
  'spacer',
] as const;

export type EditorBlockType = (typeof EDITOR_BLOCK_TYPES)[number];

export interface EditorBlock {
  id: string;
  type: EditorBlockType;
  props: Record<string, unknown>;
  children?: EditorBlock[];
}

export const EDITOR_SCHEMA_VERSION = 1 as const;

export interface EditorDocument {
  schemaVersion: typeof EDITOR_SCHEMA_VERSION;
  id: string;
  title: string;
  blocks: EditorBlock[];
  updatedAt: string;
}

export type EditorDevice = 'desktop' | 'tablet' | 'mobile';

export const DND_NEW_BLOCK = 'application/x-culturali-new-block';
export const DND_MOVE_BLOCK = 'application/x-culturali-move-block';

export function createEditorId(prefix = 'blk'): string {
  const random =
    typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function'
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${random}`.slice(0, 64);
}
