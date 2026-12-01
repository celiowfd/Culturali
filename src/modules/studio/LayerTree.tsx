import { getEditorDefinition } from './editor-catalog';
import { blockPreview } from './editor-tree';
import type { EditorBlock } from './editor-types';

interface LayerTreeProps {
  blocks: EditorBlock[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function LayerTree({ blocks, selectedId, onSelect }: LayerTreeProps) {
  if (blocks.length === 0) {
    return (
      <p className="rounded-md border border-ivory/10 bg-surface/40 p-sm text-[11px] text-muted">
        Estrutura vazia. Adicione o primeiro bloco.
      </p>
    );
  }

  return (
    <ul role="tree" aria-label="Estrutura do documento" className="flex flex-col gap-0.5">
      <LayerNodes blocks={blocks} selectedId={selectedId} onSelect={onSelect} depth={0} />
    </ul>
  );
}

function LayerNodes({
  blocks,
  selectedId,
  onSelect,
  depth,
}: LayerTreeProps & { depth: number }) {
  return (
    <>
      {blocks.map((block) => {
        const definition = getEditorDefinition(block.type);
        const Icon = definition.icon;
        const selected = selectedId === block.id;
        const preview = blockPreview(block);
        return (
          <li key={block.id} role="treeitem" aria-selected={selected} aria-label={`${definition.name} ${preview}`}>
            <button
              type="button"
              onClick={() => onSelect(block.id)}
              className={`flex w-full items-center gap-xs rounded-sm py-1 pr-xs text-left text-[10px] transition ${
                selected ? 'bg-gold/15 text-gold-light' : 'text-muted hover:bg-surface/70 hover:text-ivory'
              }`}
              style={{ paddingLeft: `${8 + depth * 12}px` }}
            >
              <Icon size={12} className="shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">
                <span className="font-semibold">{definition.name}</span>
                {preview ? <span className="ml-1 text-muted/80">· {preview}</span> : null}
              </span>
            </button>
            {block.children && block.children.length > 0 ? (
              <ul role="group" className="flex flex-col gap-0.5">
                <LayerNodes
                  blocks={block.children}
                  selectedId={selectedId}
                  onSelect={onSelect}
                  depth={depth + 1}
                />
              </ul>
            ) : null}
          </li>
        );
      })}
    </>
  );
}
