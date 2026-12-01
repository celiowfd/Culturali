import { createContext, useContext, useState, type CSSProperties, type DragEvent } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  GripVertical,
  Monitor,
  Smartphone,
  Tablet,
  Trash2,
} from 'lucide-react';
import {
  DND_MOVE_BLOCK,
  DND_NEW_BLOCK,
  EDITOR_BLOCK_TYPES,
  type EditorBlock,
  type EditorBlockType,
  type EditorDevice,
  type EditorDocument,
} from './editor-types';
import { getEditorDefinition } from './editor-catalog';
import { BlockRenderer } from './BlockRenderer';

interface CanvasContextValue {
  document: EditorDocument;
  selectedId: string | null;
  device: EditorDevice;
  preview: boolean;
  dragging: boolean;
  onSelect: (id: string | null) => void;
  onDropNew: (type: EditorBlockType, parentId: string | null, index: number) => void;
  onDropMove: (id: string, parentId: string | null, index: number) => void;
  onMove: (id: string, direction: -1 | 1) => void;
  onDuplicate: (id: string) => void;
  onRemove: (id: string) => void;
  onSetDragging: (value: boolean) => void;
}

const CanvasContext = createContext<CanvasContextValue | null>(null);

function useCanvas(): CanvasContextValue {
  const value = useContext(CanvasContext);
  if (!value) throw new Error('CanvasContext ausente.');
  return value;
}

type ListLayout = { type: 'stack'; gap: number } | { type: 'grid'; count: number; gap: number };

interface BlockListProps {
  blocks: EditorBlock[];
  parentId: string | null;
  layout: ListLayout;
}

function hasBlockPayload(event: DragEvent): boolean {
  const types = Array.from(event.dataTransfer.types);
  return types.includes(DND_NEW_BLOCK) || types.includes(DND_MOVE_BLOCK);
}

function DropZone({
  parentId,
  index,
  variant = 'line',
  className = '',
  style,
}: {
  parentId: string | null;
  index: number;
  variant?: 'line' | 'empty';
  className?: string;
  style?: CSSProperties;
}) {
  const { dragging, preview, onDropNew, onDropMove, onSetDragging } = useCanvas();
  const [over, setOver] = useState(false);

  if (preview) return null;
  if (!dragging && variant === 'line') return null;

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    const movingId = event.dataTransfer.getData(DND_MOVE_BLOCK);
    const newType = event.dataTransfer.getData(DND_NEW_BLOCK);
    setOver(false);
    onSetDragging(false);
    if (movingId) {
      onDropMove(movingId, parentId, index);
    } else if (newType && (EDITOR_BLOCK_TYPES as readonly string[]).includes(newType)) {
      onDropNew(newType as EditorBlockType, parentId, index);
    }
  }

  const base =
    variant === 'empty'
      ? 'flex min-h-[96px] w-full items-center justify-center rounded-card border border-dashed text-[11px]'
      : 'flex h-7 w-full items-center justify-center rounded-md border border-dashed text-[10px]';

  return (
    <div
      className={`${base} transition-colors ${
        over
          ? 'border-gold/80 bg-gold/10 text-gold-light'
          : 'border-ivory/20 bg-white/[0.02] text-muted'
      } ${className}`}
      style={style}
      onDragEnter={(event) => {
        if (!hasBlockPayload(event)) return;
        event.preventDefault();
        setOver(true);
      }}
      onDragOver={(event) => {
        if (!hasBlockPayload(event)) return;
        event.preventDefault();
        event.stopPropagation();
        event.dataTransfer.dropEffect = event.dataTransfer.types.includes(DND_MOVE_BLOCK) ? 'move' : 'copy';
      }}
      onDragLeave={() => setOver(false)}
      onDrop={handleDrop}
      data-drop-parent={parentId ?? 'root'}
      data-drop-index={index}
    >
      {variant === 'empty' ? 'Solte um bloco aqui ou use a paleta à esquerda' : over ? 'Soltar aqui' : ''}
    </div>
  );
}

export function BlockList({ blocks, parentId, layout }: BlockListProps) {
  const { preview, device } = useCanvas();

  if (layout.type === 'grid') {
    return (
      <div
        className="grid w-full"
        style={{
          gridTemplateColumns:
            device === 'mobile'
              ? '1fr'
              : `repeat(${Math.max(1, Math.min(3, layout.count))}, minmax(0, 1fr))`,
          gap: layout.gap,
        }}
      >
        {blocks.map((block, index) => (
          <BlockShell key={block.id} block={block} index={index} siblingsCount={blocks.length} />
        ))}
        {!preview && blocks.length === 0 ? (
          <DropZone parentId={parentId} index={0} variant="empty" style={{ gridColumn: '1 / -1' }} />
        ) : null}
        {!preview && blocks.length > 0 ? (
          <DropZone parentId={parentId} index={blocks.length} style={{ gridColumn: '1 / -1' }} />
        ) : null}
      </div>
    );
  }

  if (blocks.length === 0) {
    return preview ? (
      <div className="flex min-h-[160px] items-center justify-center rounded-card border border-dashed border-ivory/10 text-[11px] text-muted">
        Página vazia — adicione blocos no editor.
      </div>
    ) : (
      <DropZone parentId={parentId} index={0} variant="empty" />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: layout.gap }}>
      {blocks.map((block, index) => (
        <div key={block.id}>
          <DropZone parentId={parentId} index={index} />
          <BlockShell block={block} index={index} siblingsCount={blocks.length} />
        </div>
      ))}
      <DropZone parentId={parentId} index={blocks.length} />
    </div>
  );
}

function BlockToolbar({
  block,
  index,
  siblingsCount,
}: {
  block: EditorBlock;
  index: number;
  siblingsCount: number;
}) {
  const { onMove, onDuplicate, onRemove, onSetDragging } = useCanvas();
  const label = getEditorDefinition(block.type).name;

  return (
    <div
      className="absolute -top-4 right-2 z-20 flex items-center gap-0.5 rounded-md border border-gold/30 bg-midnight/95 p-0.5 shadow-lg backdrop-blur"
      onClick={(event) => event.stopPropagation()}
      role="toolbar"
      aria-label={`Ações do bloco ${label}`}
    >
      <button
        type="button"
        draggable
        onDragStart={(event) => {
          event.dataTransfer.effectAllowed = 'move';
          event.dataTransfer.setData(DND_MOVE_BLOCK, block.id);
          event.dataTransfer.setData('text/plain', block.id);
          onSetDragging(true);
        }}
        onDragEnd={() => onSetDragging(false)}
        className="cursor-grab rounded p-1 text-muted hover:bg-surface hover:text-gold-light active:cursor-grabbing"
        title="Arrastar bloco"
        aria-label={`Arrastar ${label}`}
      >
        <GripVertical size={13} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onMove(block.id, -1)}
        disabled={index === 0}
        className="rounded p-1 text-muted hover:bg-surface hover:text-ivory disabled:cursor-not-allowed disabled:opacity-30"
        title="Mover para cima"
        aria-label={`Mover ${label} para cima`}
      >
        <ChevronUp size={13} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onMove(block.id, 1)}
        disabled={index >= siblingsCount - 1}
        className="rounded p-1 text-muted hover:bg-surface hover:text-ivory disabled:cursor-not-allowed disabled:opacity-30"
        title="Mover para baixo"
        aria-label={`Mover ${label} para baixo`}
      >
        <ChevronDown size={13} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onDuplicate(block.id)}
        className="rounded p-1 text-muted hover:bg-surface hover:text-ivory"
        title="Duplicar bloco"
        aria-label={`Duplicar ${label}`}
      >
        <Copy size={13} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onRemove(block.id)}
        className="rounded p-1 text-muted hover:bg-red-500/15 hover:text-red-300"
        title="Excluir bloco"
        aria-label={`Excluir ${label}`}
      >
        <Trash2 size={13} aria-hidden="true" />
      </button>
    </div>
  );
}

function BlockShell({ block, index, siblingsCount }: { block: EditorBlock; index: number; siblingsCount: number }) {
  const { selectedId, device, preview, dragging, onSelect } = useCanvas();
  const selected = selectedId === block.id;
  const definition = getEditorDefinition(block.type);
  const children = block.children ?? [];

  const gap = Number(block.props.gap);
  const count = Number(block.props.count);

  return (
    <div
      className={`group/block relative rounded-md transition-shadow ${
        preview ? '' : selected ? 'ring-2 ring-gold/70 ring-offset-2 ring-offset-[#071425]' : 'hover:ring-1 hover:ring-ivory/15'
      }`}
      onClick={(event) => {
        if (preview) return;
        event.stopPropagation();
        onSelect(block.id);
      }}
      data-block-id={block.id}
      data-block-type={block.type}
    >
      {!preview ? <BlockToolbar block={block} index={index} siblingsCount={siblingsCount} /> : null}
      <div className={preview ? '' : 'rounded-[14px] p-0.5'}>
        <BlockRenderer
          block={block}
          device={device}
          editing={!preview}
          childrenRenderer={
            preview
              ? undefined
              : (childrenBlocks, parentId) => (
                  <BlockList
                    blocks={childrenBlocks}
                    parentId={parentId}
                    layout={
                      block.type === 'columns'
                        ? {
                            type: 'grid',
                            count: Number.isFinite(count) ? count : 3,
                            gap: Number.isFinite(gap) ? gap : 16,
                          }
                        : { type: 'stack', gap: Number.isFinite(gap) ? gap : 16 }
                    }
                  />
                )
          }
        />
      </div>
      {!preview && definition.isContainer && children.length === 0 && dragging ? (
        <span className="pointer-events-none absolute inset-0 rounded-card border border-gold/25" aria-hidden="true" />
      ) : null}
      {!preview && selected ? (
        <span className="pointer-events-none absolute -top-2 left-2 z-10 rounded-pill bg-gold px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-midnight">
          {definition.name}
        </span>
      ) : null}
    </div>
  );
}

const DEVICE_WIDTH: Record<EditorDevice, string> = {
  desktop: '100%',
  tablet: '768px',
  mobile: '390px',
};

const DEVICE_LABEL: Record<EditorDevice, string> = {
  desktop: 'Desktop',
  tablet: 'Tablet',
  mobile: 'Celular',
};

export interface EditorCanvasProps {
  document: EditorDocument;
  selectedId: string | null;
  device: EditorDevice;
  preview: boolean;
  dragging: boolean;
  onSelect: (id: string | null) => void;
  onDropNew: (type: EditorBlockType, parentId: string | null, index: number) => void;
  onDropMove: (id: string, parentId: string | null, index: number) => void;
  onMove: (id: string, direction: -1 | 1) => void;
  onDuplicate: (id: string) => void;
  onRemove: (id: string) => void;
  onSetDragging: (value: boolean) => void;
}

export function EditorCanvas(props: EditorCanvasProps) {
  const { document, device, preview, selectedId, dragging, onSelect } = props;
  const value: CanvasContextValue = { ...props };

  return (
    <CanvasContext.Provider value={value}>
      <div
        className="rounded-card border border-ivory/10 bg-[#071425] p-sm sm:p-md"
        onClick={() => {
          if (!preview) onSelect(null);
        }}
        data-testid="editor-canvas"
      >
        <div
          className="mx-auto transition-[width] duration-300"
          style={{ width: DEVICE_WIDTH[device], maxWidth: '100%' }}
        >
          <div className="overflow-hidden rounded-card border border-ivory/15 bg-midnight shadow-2xl">
            <div className="flex items-center gap-xs border-b border-ivory/10 bg-surface/80 px-sm py-2">
              <span className="flex gap-1" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-red-400/60" />
                <span className="h-2 w-2 rounded-full bg-amber-300/60" />
                <span className="h-2 w-2 rounded-full bg-emerald-400/60" />
              </span>
              <span className="ml-xs truncate font-mono text-[10px] text-muted">culturali.example/projeto</span>
              <span className="ml-auto flex items-center gap-xs rounded-pill border border-ivory/10 bg-midnight/60 px-xs py-0.5 text-[9px] text-muted">
                {device === 'desktop' ? <Monitor size={10} aria-hidden="true" /> : null}
                {device === 'tablet' ? <Tablet size={10} aria-hidden="true" /> : null}
                {device === 'mobile' ? <Smartphone size={10} aria-hidden="true" /> : null}
                {DEVICE_LABEL[device]}
              </span>
              {dragging ? (
                <span className="rounded-pill border border-gold/40 bg-gold/10 px-xs py-0.5 text-[9px] text-gold-light">
                  Soltando bloco…
                </span>
              ) : null}
            </div>
            <div
              className={`min-h-[560px] bg-gradient-to-b from-midnight via-[#08182a] to-midnight p-sm sm:p-lg ${
                preview ? '' : 'pt-lg'
              }`}
            >
              <BlockList blocks={document.blocks} parentId={null} layout={{ type: 'stack', gap: 16 }} />
            </div>
          </div>
        </div>
        {!preview ? (
          <p className="mt-sm text-center text-[10px] text-muted">
            {selectedId ? 'Bloco selecionado · edite as propriedades à direita' : 'Clique em um bloco para editar · arraste pelo ícone de alça'}
          </p>
        ) : null}
      </div>
    </CanvasContext.Provider>
  );
}
