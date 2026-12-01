import { useEffect, useMemo, useReducer, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Download,
  Eye,
  EyeOff,
  Layers,
  Monitor,
  Redo2,
  Smartphone,
  Tablet,
  Undo2,
} from 'lucide-react';
import { BlockPalette } from './BlockPalette';
import { EditorCanvas } from './EditorCanvas';
import { Inspector } from './Inspector';
import { LayerTree } from './LayerTree';
import { createBlock } from './editor-catalog';
import { createEmptyDocument, createStarterDocument } from './editor-defaults';
import { createCmsExportJson } from './editor-export';
import { createEditorState, editorReducer } from './editor-reducer';
import { countBlocks, countContainers, findBlock, findBlockLocation, getBlockPath } from './editor-tree';
import { readEditorDraft, writeEditorDraft } from './editor-storage';
import {
  createEditorId,
  type EditorBlock,
  type EditorBlockType,
  type EditorDevice,
} from './editor-types';

type SidebarTab = 'blocks' | 'structure';

const DEVICE_OPTIONS: { value: EditorDevice; label: string; icon: typeof Monitor }[] = [
  { value: 'desktop', label: 'Desktop', icon: Monitor },
  { value: 'tablet', label: 'Tablet', icon: Tablet },
  { value: 'mobile', label: 'Celular', icon: Smartphone },
];

function insertionTarget(
  documentBlocks: EditorBlock[],
  selected: EditorBlock | null,
): { parentId: string | null; index: number } {
  if (selected && (selected.type === 'container' || selected.type === 'columns')) {
    return { parentId: selected.id, index: selected.children?.length ?? 0 };
  }
  if (selected) {
    const location = findBlockLocation(documentBlocks, selected.id);
    if (location) return { parentId: location.parentId, index: location.index + 1 };
  }
  return { parentId: null, index: documentBlocks.length };
}

export function VisualEditorPage() {
  const [draft] = useState(() => readEditorDraft() ?? createStarterDocument());
  const [state, dispatch] = useReducer(editorReducer, draft, createEditorState);
  const [device, setDevice] = useState<EditorDevice>('desktop');
  const [preview, setPreview] = useState(false);
  const [tab, setTab] = useState<SidebarTab>('blocks');
  const [dragging, setDragging] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    writeEditorDraft(state.present);
    setSavedAt(
      new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    );
  }, [state.present]);

  const selected = state.selectedId ? findBlock(state.present.blocks, state.selectedId) : null;
  const path = state.selectedId ? getBlockPath(state.present.blocks, state.selectedId) : [];
  const totals = useMemo(
    () => ({
      blocks: countBlocks(state.present.blocks),
      containers: countContainers(state.present.blocks),
    }),
    [state.present.blocks],
  );

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName ?? '';
      const editingField =
        tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(target?.isContentEditable);
      if (editingField) return;

      const key = event.key.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && key === 'z') {
        event.preventDefault();
        dispatch({ type: event.shiftKey ? 'redo' : 'undo' });
        return;
      }
      if ((event.ctrlKey || event.metaKey) && key === 'y') {
        event.preventDefault();
        dispatch({ type: 'redo' });
        return;
      }
      if (event.key === 'Escape') {
        dispatch({ type: 'select', id: null });
        return;
      }
      if (!preview && (event.key === 'Delete' || event.key === 'Backspace') && state.selectedId) {
        event.preventDefault();
        dispatch({ type: 'remove', id: state.selectedId });
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [preview, state.selectedId]);

  function addBlock(type: EditorBlockType) {
    const target = insertionTarget(state.present.blocks, selected);
    dispatch({
      type: 'insert',
      parentId: target.parentId,
      index: target.index,
      block: createBlock(type),
    });
    setNotice(null);
  }

  function moveBlock(id: string, direction: -1 | 1) {
    const location = findBlockLocation(state.present.blocks, id);
    if (!location) return;
    if (direction === -1 && location.index === 0) return;
    const targetIndex = direction === -1 ? location.index - 1 : location.index + 2;
    dispatch({ type: 'move', id, parentId: location.parentId, index: targetIndex });
  }

  function removeBlock(id: string) {
    dispatch({ type: 'remove', id });
  }

  function duplicateBlock(id: string) {
    dispatch({ type: 'duplicate', id, newId: createEditorId('blk') });
  }

  function addChild(parentId: string, type: 'heading' | 'paragraph' | 'card') {
    const parent = findBlock(state.present.blocks, parentId);
    if (!parent) return;
    dispatch({
      type: 'insert',
      parentId,
      index: parent.children?.length ?? 0,
      block: createBlock(type),
    });
  }

  function renameDocument(title: string) {
    dispatch({ type: 'rename', title: title.slice(0, 200) || 'Sem título' });
  }

  function resetDocument() {
    if (!window.confirm('Restaurar o modelo de exemplo? O rascunho local atual será substituído.')) return;
    dispatch({ type: 'replace', document: createStarterDocument() });
    setNotice('Modelo de exemplo restaurado.');
  }

  function clearDocument() {
    if (!window.confirm('Limpar todos os blocos do documento?')) return;
    dispatch({ type: 'replace', document: createEmptyDocument() });
    setNotice('Documento limpo.');
  }

  function exportJson() {
    try {
      const json = createCmsExportJson(state.present);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'culturali-studio-export.json';
      anchor.click();
      URL.revokeObjectURL(url);
      setNotice('JSON exportado e validado pelo contrato CMS (rascunho, noindex).');
    } catch {
      setNotice('Não foi possível exportar: o conteúdo não passou na validação do contrato CMS.');
    }
  }

  return (
    <div className="flex flex-col gap-md pb-xl">
      <section className="glass-strong rounded-card border border-gold/20 p-md sm:p-lg">
        <div className="flex flex-col gap-md xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-xs">
              <span className="font-label text-[10px] uppercase tracking-[0.18em] text-gold-light">
                CMS-03 · Editor visual
              </span>
              <Link
                to="/app/admin/cms"
                className="rounded-pill border border-ivory/15 px-xs py-0.5 text-[9px] text-muted transition hover:border-gold/40 hover:text-gold-light"
              >
                Admin / CMS
              </Link>
            </div>
            <input
              value={state.present.title}
              onChange={(event) => renameDocument(event.target.value)}
              readOnly={preview}
              maxLength={200}
              aria-label="Título do documento"
              className="mt-xs w-full rounded-sm border border-transparent bg-transparent font-display text-2xl font-bold text-ivory outline-none transition focus:border-gold/40 focus:bg-midnight/50 focus:px-sm sm:text-3xl"
            />
            <p className="mt-1 text-[11px] text-muted">
              Rascunho local · {savedAt ? `salvo às ${savedAt}` : 'carregando'} · sem publicação · WordPress apenas como referência
            </p>
            {notice ? (
              <p className="mt-xs inline-flex rounded-pill border border-gold/30 bg-gold/10 px-sm py-0.5 text-[10px] text-gold-light">
                {notice}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-xs">
            <button
              type="button"
              onClick={() => dispatch({ type: 'undo' })}
              disabled={state.past.length === 0}
              className="tap inline-flex items-center gap-1 rounded-btn border border-ivory/15 px-sm py-2 text-[11px] font-semibold text-ivory transition hover:border-gold/40 disabled:cursor-not-allowed disabled:opacity-30"
              title="Desfazer (Ctrl+Z)"
            >
              <Undo2 size={13} aria-hidden="true" /> Desfazer
            </button>
            <button
              type="button"
              onClick={() => dispatch({ type: 'redo' })}
              disabled={state.future.length === 0}
              className="tap inline-flex items-center gap-1 rounded-btn border border-ivory/15 px-sm py-2 text-[11px] font-semibold text-ivory transition hover:border-gold/40 disabled:cursor-not-allowed disabled:opacity-30"
              title="Refazer (Ctrl+Shift+Z / Ctrl+Y)"
            >
              <Redo2 size={13} aria-hidden="true" /> Refazer
            </button>
            <button
              type="button"
              onClick={exportJson}
              className="tap inline-flex items-center gap-1 rounded-btn border border-gold/35 bg-gold/10 px-sm py-2 text-[11px] font-semibold text-gold-light transition hover:bg-gold/20"
            >
              <Download size={13} aria-hidden="true" /> Exportar JSON CMS
            </button>
            <button
              type="button"
              onClick={() => setPreview((current) => !current)}
              className={`tap inline-flex items-center gap-1 rounded-btn border px-sm py-2 text-[11px] font-semibold transition ${
                preview
                  ? 'border-gold/50 bg-gold/20 text-gold-light'
                  : 'border-ivory/15 text-ivory hover:border-gold/40'
              }`}
              aria-pressed={preview}
            >
              {preview ? <EyeOff size={13} aria-hidden="true" /> : <Eye size={13} aria-hidden="true" />}
              {preview ? 'Voltar ao editor' : 'Visualizar'}
            </button>
          </div>
        </div>
      </section>

      <div
        className={`grid items-start gap-md ${
          preview ? 'grid-cols-1' : 'lg:grid-cols-[240px_minmax(0,1fr)] 2xl:grid-cols-[248px_minmax(0,1fr)_312px]'
        }`}
      >
        {!preview ? (
          <aside className="glass flex flex-col gap-sm rounded-card border border-ivory/10 p-sm lg:sticky lg:top-0">
            <div className="grid grid-cols-2 gap-1 rounded-pill border border-ivory/10 bg-midnight/60 p-0.5">
              <button
                type="button"
                onClick={() => setTab('blocks')}
                className={`flex items-center justify-center gap-1 rounded-pill py-1.5 text-[10px] font-semibold transition ${
                  tab === 'blocks' ? 'bg-gold/20 text-gold-light' : 'text-muted hover:text-ivory'
                }`}
                aria-pressed={tab === 'blocks'}
              >
                <Layers size={11} aria-hidden="true" /> Blocos
              </button>
              <button
                type="button"
                onClick={() => setTab('structure')}
                className={`flex items-center justify-center gap-1 rounded-pill py-1.5 text-[10px] font-semibold transition ${
                  tab === 'structure' ? 'bg-gold/20 text-gold-light' : 'text-muted hover:text-ivory'
                }`}
                aria-pressed={tab === 'structure'}
              >
                <Layers size={11} aria-hidden="true" /> Estrutura
              </button>
            </div>
            {tab === 'blocks' ? (
              <BlockPalette onAdd={addBlock} onSetDragging={setDragging} />
            ) : (
              <LayerTree
                blocks={state.present.blocks}
                selectedId={state.selectedId}
                onSelect={(id) => dispatch({ type: 'select', id })}
              />
            )}
          </aside>
        ) : null}

        <section className="flex min-w-0 flex-col gap-sm">
          {!preview ? (
            <div className="glass flex flex-wrap items-center justify-between gap-sm rounded-card border border-ivory/10 p-xs">
              <div className="flex items-center gap-1 rounded-pill border border-ivory/10 bg-midnight/60 p-0.5" role="group" aria-label="Pré-visualização por dispositivo">
                {DEVICE_OPTIONS.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setDevice(value)}
                    className={`inline-flex items-center gap-1 rounded-pill px-sm py-1 text-[10px] font-semibold transition ${
                      device === value ? 'bg-gold/20 text-gold-light' : 'text-muted hover:text-ivory'
                    }`}
                    aria-pressed={device === value}
                  >
                    <Icon size={12} aria-hidden="true" /> {label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-sm px-xs text-[10px] text-muted">
                <span>{totals.blocks} blocos</span>
                <span aria-hidden="true">·</span>
                <span>{totals.containers} containers</span>
                <span aria-hidden="true">·</span>
                <span className="hidden sm:inline">arraste e solte para organizar</span>
              </div>
            </div>
          ) : (
            <div className="rounded-card border border-gold/20 bg-gold/[0.06] px-sm py-2 text-[10px] text-gold-light">
              Modo visualização · o conteúdo está somente leitura nesta demo.
            </div>
          )}

          <EditorCanvas
            document={state.present}
            selectedId={state.selectedId}
            device={device}
            preview={preview}
            dragging={dragging}
            onSelect={(id) => dispatch({ type: 'select', id })}
            onDropNew={(type, parentId, index) =>
              dispatch({ type: 'insert', parentId, index, block: createBlock(type) })
            }
            onDropMove={(id, parentId, index) => dispatch({ type: 'move', id, parentId, index })}
            onMove={moveBlock}
            onDuplicate={duplicateBlock}
            onRemove={removeBlock}
            onSetDragging={setDragging}
          />
        </section>

        {!preview ? (
          <aside className="glass rounded-card border border-ivory/10 p-sm 2xl:sticky 2xl:top-0">
            <Inspector
              document={state.present}
              selected={selected}
              path={path}
              onUpdate={(id, props) => dispatch({ type: 'update', id, props })}
              onDuplicate={duplicateBlock}
              onRemove={removeBlock}
              onAddChild={addChild}
              onRenameDocument={renameDocument}
              onReset={resetDocument}
              onClear={clearDocument}
            />
          </aside>
        ) : null}
      </div>
    </div>
  );
}
