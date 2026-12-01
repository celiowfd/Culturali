import { describe, expect, it } from 'vitest';
import { createBlock } from './editor-catalog';
import {
  blockPreview,
  countBlocks,
  countContainers,
  duplicateBlockInTree,
  findBlock,
  findBlockLocation,
  getBlockPath,
  insertBlockAt,
  isDescendant,
  maxDepth,
  moveBlockInTree,
  removeBlockById,
  updateBlockProps,
} from './editor-tree';
import type { EditorBlock } from './editor-types';

function makeTree(): EditorBlock[] {
  const heading = createBlock('heading', { text: 'Abertura' }, 'heading-a');
  const paragraph = createBlock('paragraph', { text: 'Texto interno' }, 'paragraph-a');
  const container = {
    ...createBlock('container', {}, 'container-a'),
    children: [paragraph],
  };
  return [heading, container];
}

describe('editor-tree', () => {
  it('insere blocos na raiz e dentro de containers', () => {
    let blocks = insertBlockAt([], null, 0, createBlock('heading', {}, 'heading-root'));
    expect(blocks.map((block) => block.id)).toEqual(['heading-root']);

    blocks = insertBlockAt(blocks, null, 1, createBlock('container', {}, 'container-root'));
    blocks = insertBlockAt(blocks, 'container-root', 0, createBlock('paragraph', {}, 'paragraph-child'));

    expect(findBlock(blocks, 'paragraph-child')?.type).toBe('paragraph');
    const location = findBlockLocation(blocks, 'paragraph-child');
    expect(location?.parentId).toBe('container-root');
    expect(location?.index).toBe(0);
  });

  it('move blocos entre pais e impede mover um container para dentro de si', () => {
    const blocks = makeTree();
    const moved = moveBlockInTree(blocks, 'heading-a', 'container-a', 1);
    expect(findBlock(moved, 'heading-a')).toBeTruthy();
    expect(findBlockLocation(moved, 'heading-a')?.parentId).toBe('container-a');

    const blocked = moveBlockInTree(blocks, 'container-a', 'paragraph-a', 0);
    expect(blocked).toBe(blocks);
    expect(isDescendant(blocks, 'container-a', 'paragraph-a')).toBe(true);
    expect(isDescendant(blocks, 'container-a', 'heading-a')).toBe(false);
  });

  it('remove blocos aninhados e atualiza propriedades', () => {
    const blocks = makeTree();
    const removed = removeBlockById(blocks, 'paragraph-a');
    expect(removed.removed?.id).toBe('paragraph-a');
    expect(findBlock(removed.blocks, 'paragraph-a')).toBeNull();

    const updated = updateBlockProps(blocks, 'heading-a', { text: 'Novo título' });
    expect(findBlock(updated, 'heading-a')?.props.text).toBe('Novo título');
  });

  it('duplica containers com novos ids em toda a árvore', () => {
    const blocks = makeTree();
    const result = duplicateBlockInTree(blocks, 'container-a', 'container-copy');
    expect(result.newBlock?.id).toBe('container-copy');
    expect(result.newBlock?.children?.[0].id).not.toBe('paragraph-a');

    const location = findBlockLocation(result.blocks, 'container-copy');
    expect(location?.index).toBe(2);
    expect(findBlock(result.blocks, 'container-copy')?.children).toHaveLength(1);
  });

  it('calcula caminho, profundidade, contadores e prévia', () => {
    const blocks = makeTree();
    expect(getBlockPath(blocks, 'paragraph-a').map((block) => block.id)).toEqual([
      'container-a',
      'paragraph-a',
    ]);
    expect(maxDepth(blocks)).toBe(2);
    expect(countBlocks(blocks)).toBe(3);
    expect(countContainers(blocks)).toBe(1);
    expect(blockPreview(blocks[0])).toBe('Abertura');
    expect(blockPreview(blocks[1])).toBe('1 bloco(s)');
    expect(getBlockPath(blocks, 'inexistente')).toEqual([]);
  });
});
