import { createEditorId, type EditorBlock } from './editor-types';

export interface BlockLocation {
  block: EditorBlock;
  parentId: string | null;
  index: number;
}

export function findBlock(blocks: EditorBlock[], id: string): EditorBlock | null {
  for (const block of blocks) {
    if (block.id === id) return block;
    if (block.children) {
      const found = findBlock(block.children, id);
      if (found) return found;
    }
  }
  return null;
}

export function findBlockLocation(
  blocks: EditorBlock[],
  id: string,
  parentId: string | null = null,
): BlockLocation | null {
  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];
    if (block.id === id) return { block, parentId, index };
    if (block.children) {
      const found = findBlockLocation(block.children, id, block.id);
      if (found) return found;
    }
  }
  return null;
}

export function getBlockPath(blocks: EditorBlock[], id: string): EditorBlock[] {
  function walk(list: EditorBlock[], path: EditorBlock[]): EditorBlock[] | null {
    for (const block of list) {
      const nextPath = [...path, block];
      if (block.id === id) return nextPath;
      if (block.children) {
        const found = walk(block.children, nextPath);
        if (found) return found;
      }
    }
    return null;
  }
  return walk(blocks, []) ?? [];
}

export function insertBlockAt(
  blocks: EditorBlock[],
  parentId: string | null,
  index: number,
  block: EditorBlock,
): EditorBlock[] {
  if (parentId === null) {
    const target = Math.max(0, Math.min(index, blocks.length));
    return [...blocks.slice(0, target), block, ...blocks.slice(target)];
  }
  return mapContainers(blocks, parentId, (container) => {
    const children = container.children ?? [];
    const target = Math.max(0, Math.min(index, children.length));
    return {
      ...container,
      children: [...children.slice(0, target), block, ...children.slice(target)],
    };
  });
}

function mapContainers(
  blocks: EditorBlock[],
  parentId: string,
  mapper: (container: EditorBlock) => EditorBlock,
): EditorBlock[] {
  return blocks.map((block) => {
    if (block.id === parentId) return mapper(block);
    if (block.children) {
      const children = mapContainers(block.children, parentId, mapper);
      return { ...block, children };
    }
    return block;
  });
}

export function updateBlockProps(
  blocks: EditorBlock[],
  id: string,
  patch: Record<string, unknown>,
): EditorBlock[] {
  return blocks.map((block) => {
    if (block.id === id) return { ...block, props: { ...block.props, ...patch } };
    if (block.children) {
      return { ...block, children: updateBlockProps(block.children, id, patch) };
    }
    return block;
  });
}

export function removeBlockById(
  blocks: EditorBlock[],
  id: string,
): { blocks: EditorBlock[]; removed: EditorBlock | null } {
  const index = blocks.findIndex((block) => block.id === id);
  if (index >= 0) {
    return { blocks: [...blocks.slice(0, index), ...blocks.slice(index + 1)], removed: blocks[index] };
  }
  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i];
    if (!block.children) continue;
    const result = removeBlockById(block.children, id);
    if (result.removed) {
      const next = [...blocks];
      next[i] = { ...block, children: result.blocks };
      return { blocks: next, removed: result.removed };
    }
  }
  return { blocks, removed: null };
}

export function isDescendant(blocks: EditorBlock[], ancestorId: string, candidateId: string): boolean {
  const ancestor = findBlock(blocks, ancestorId);
  if (!ancestor?.children) return false;

  function contains(list: EditorBlock[]): boolean {
    for (const block of list) {
      if (block.id === candidateId) return true;
      if (block.children && contains(block.children)) return true;
    }
    return false;
  }

  return contains(ancestor.children);
}

export function moveBlockInTree(
  blocks: EditorBlock[],
  id: string,
  parentId: string | null,
  index: number,
): EditorBlock[] {
  if (parentId === id) return blocks;
  if (parentId && isDescendant(blocks, id, parentId)) return blocks;

  const location = findBlockLocation(blocks, id);
  if (!location) return blocks;

  if (location.parentId === parentId) {
    if (index === location.index || index === location.index + 1) return blocks;
  }

  const targetIndex =
    location.parentId === parentId && location.index < index ? index - 1 : index;
  const removed = removeBlockById(blocks, id);
  if (!removed.removed) return blocks;
  return insertBlockAt(removed.blocks, parentId, targetIndex, removed.removed);
}

function cloneBlock(block: EditorBlock, id: string): EditorBlock {
  return {
    id,
    type: block.type,
    props: JSON.parse(JSON.stringify(block.props)) as Record<string, unknown>,
    ...(block.children
      ? { children: block.children.map((child) => cloneBlock(child, createEditorId('blk'))) }
      : {}),
  };
}

export function duplicateBlockInTree(
  blocks: EditorBlock[],
  id: string,
  newId = createEditorId('blk'),
): { blocks: EditorBlock[]; newBlock: EditorBlock | null } {
  const location = findBlockLocation(blocks, id);
  if (!location) return { blocks, newBlock: null };
  const newBlock = cloneBlock(location.block, newId);
  return {
    blocks: insertBlockAt(blocks, location.parentId, location.index + 1, newBlock),
    newBlock,
  };
}

export function countBlocks(blocks: EditorBlock[]): number {
  return blocks.reduce(
    (total, block) => total + 1 + (block.children ? countBlocks(block.children) : 0),
    0,
  );
}

export function countContainers(blocks: EditorBlock[]): number {
  return blocks.reduce(
    (total, block) =>
      total +
      (block.type === 'container' || block.type === 'columns' ? 1 : 0) +
      (block.children ? countContainers(block.children) : 0),
    0,
  );
}

export function maxDepth(blocks: EditorBlock[], depth = 1): number {
  return blocks.reduce(
    (max, block) => Math.max(max, block.children ? maxDepth(block.children, depth + 1) : depth),
    0,
  );
}

export function blockPreview(block: EditorBlock): string {
  if (block.type === 'container' || block.type === 'columns') {
    return `${block.children?.length ?? 0} bloco(s)`;
  }
  const props = block.props;
  const candidate = props.text ?? props.title ?? props.label ?? props.name ?? props.quote;
  if (typeof candidate === 'string' && candidate.trim()) return candidate.trim().slice(0, 48);
  if (block.type === 'stat') {
    return `${props.prefix ?? ''}${props.value ?? ''}${props.suffix ?? ''}`.trim();
  }
  return '';
}
