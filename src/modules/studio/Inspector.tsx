import { Copy, Info, Layers, Plus, Trash2 } from 'lucide-react';
import { Field } from '@/components/ui/Field';
import {
  getEditorDefinition,
  type EditorField,
} from './editor-catalog';
import { countBlocks, countContainers, maxDepth } from './editor-tree';
import { safeImageSrc } from './BlockRenderer';
import type { EditorBlock, EditorDocument } from './editor-types';

const INPUT_CLASS =
  'w-full rounded-input border border-ivory/15 bg-midnight/70 px-sm py-sm text-sm text-ivory placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-gold/50';

interface InspectorProps {
  document: EditorDocument;
  selected: EditorBlock | null;
  path: EditorBlock[];
  onUpdate: (id: string, props: Record<string, unknown>) => void;
  onDuplicate: (id: string) => void;
  onRemove: (id: string) => void;
  onAddChild: (parentId: string, type: 'heading' | 'paragraph' | 'card') => void;
  onRenameDocument: (title: string) => void;
  onReset: () => void;
  onClear: () => void;
}

function rawValue(field: EditorField, value: unknown): string {
  if (field.kind === 'lines') return Array.isArray(value) ? value.join('\n') : '';
  if (value === undefined || value === null) return '';
  return String(value);
}

function parseValue(field: EditorField, raw: string): unknown {
  if (field.kind === 'number') {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return undefined;
    const min = field.min ?? parsed;
    const max = field.max ?? parsed;
    return Math.min(max, Math.max(min, parsed));
  }
  if (field.kind === 'lines') {
    return raw
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  }
  return raw;
}

export function Inspector({
  document,
  selected,
  path,
  onUpdate,
  onDuplicate,
  onRemove,
  onAddChild,
  onRenameDocument,
  onReset,
  onClear,
}: InspectorProps) {
  if (!selected) {
    const total = countBlocks(document.blocks);
    return (
      <div className="flex flex-col gap-md">
        <div>
          <p className="font-label text-[10px] uppercase tracking-[0.18em] text-gold-light">Documento</p>
          <h2 className="font-display text-headline-sm text-ivory">Configurações</h2>
        </div>

        <Field label="Título do documento">
          <input
            value={document.title}
            onChange={(event) => onRenameDocument(event.target.value)}
            className={INPUT_CLASS}
            maxLength={200}
          />
        </Field>

        <div className="grid grid-cols-2 gap-sm">
          <div className="rounded-md border border-ivory/10 bg-surface/50 p-sm">
            <div className="text-[9px] uppercase tracking-wide text-muted">Blocos</div>
            <div className="font-display text-headline-md text-ivory">{total}</div>
          </div>
          <div className="rounded-md border border-ivory/10 bg-surface/50 p-sm">
            <div className="text-[9px] uppercase tracking-wide text-muted">Containers</div>
            <div className="font-display text-headline-md text-gold-light">{countContainers(document.blocks)}</div>
          </div>
          <div className="rounded-md border border-ivory/10 bg-surface/50 p-sm">
            <div className="text-[9px] uppercase tracking-wide text-muted">Profundidade</div>
            <div className="font-display text-headline-md text-ivory">{maxDepth(document.blocks)}</div>
          </div>
          <div className="rounded-md border border-ivory/10 bg-surface/50 p-sm">
            <div className="text-[9px] uppercase tracking-wide text-muted">Status</div>
            <div className="text-[11px] font-semibold text-gold-light">Rascunho local</div>
          </div>
        </div>

        <div className="rounded-md border border-gold/20 bg-gold/[0.06] p-sm text-[10px] leading-relaxed text-gold-light/85">
          <div className="mb-xs flex items-center gap-xs font-semibold">
            <Info size={12} aria-hidden="true" /> Como editar
          </div>
          Selecione um bloco no canvas ou na estrutura. Arraste blocos da paleta para dentro de containers e colunas.
          Use Ctrl+Z / Ctrl+Y para desfazer e refazer.
        </div>

        <div className="rounded-md border border-amber-400/25 bg-amber-500/[0.08] p-sm text-[10px] leading-relaxed text-amber-200/90">
          Demo local: nada é publicado. O rascunho fica apenas neste navegador e links não navegam.
        </div>

        <div className="mt-xs flex flex-col gap-xs">
          <button
            type="button"
            onClick={onReset}
            className="tap inline-flex items-center justify-center gap-xs rounded-btn border border-ivory/15 px-sm py-2 text-[11px] font-semibold text-ivory hover:border-gold/40"
          >
            Restaurar modelo de exemplo
          </button>
          <button
            type="button"
            onClick={onClear}
            className="tap inline-flex items-center justify-center gap-xs rounded-btn border border-red-400/25 px-sm py-2 text-[11px] font-semibold text-red-300 hover:bg-red-500/10"
          >
            Limpar documento
          </button>
        </div>
      </div>
    );
  }

  const definition = getEditorDefinition(selected.type);
  const Icon = definition.icon;

  return (
    <div className="flex flex-col gap-md">
      <div>
        <p className="font-label text-[10px] uppercase tracking-[0.18em] text-gold-light">Bloco selecionado</p>
        <div className="mt-1 flex items-center gap-sm">
          <span className="flex h-8 w-8 items-center justify-center rounded-sm border border-gold/30 bg-gold/10 text-gold-light">
            <Icon size={15} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-headline-sm text-ivory">{definition.name}</h2>
            <p className="truncate text-[10px] text-muted" title={path.map((item) => item.type).join(' / ')}>
              {path.map((item) => getEditorDefinition(item.type).name).join(' / ')}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-xs">
        <button
          type="button"
          onClick={() => onDuplicate(selected.id)}
          className="tap inline-flex flex-1 items-center justify-center gap-xs rounded-btn border border-ivory/15 px-xs py-1.5 text-[10px] font-semibold text-ivory hover:border-gold/40"
        >
          <Copy size={11} aria-hidden="true" /> Duplicar
        </button>
        <button
          type="button"
          onClick={() => onRemove(selected.id)}
          className="tap inline-flex flex-1 items-center justify-center gap-xs rounded-btn border border-red-400/25 px-xs py-1.5 text-[10px] font-semibold text-red-300 hover:bg-red-500/10"
        >
          <Trash2 size={11} aria-hidden="true" /> Excluir
        </button>
      </div>

      {definition.isContainer ? (
        <div className="rounded-md border border-gold/20 bg-gold/[0.06] p-sm">
          <p className="mb-xs flex items-center gap-xs text-[10px] font-semibold text-gold-light">
            <Layers size={12} aria-hidden="true" /> Adicionar dentro
          </p>
          <div className="flex flex-wrap gap-xs">
            <button
              type="button"
              onClick={() => onAddChild(selected.id, 'heading')}
              className="tap inline-flex items-center gap-1 rounded-pill border border-ivory/15 px-xs py-1 text-[10px] text-ivory hover:border-gold/40"
            >
              <Plus size={10} aria-hidden="true" /> Título
            </button>
            <button
              type="button"
              onClick={() => onAddChild(selected.id, 'paragraph')}
              className="tap inline-flex items-center gap-1 rounded-pill border border-ivory/15 px-xs py-1 text-[10px] text-ivory hover:border-gold/40"
            >
              <Plus size={10} aria-hidden="true" /> Texto
            </button>
            <button
              type="button"
              onClick={() => onAddChild(selected.id, 'card')}
              className="tap inline-flex items-center gap-1 rounded-pill border border-ivory/15 px-xs py-1 text-[10px] text-ivory hover:border-gold/40"
            >
              <Plus size={10} aria-hidden="true" /> Cartão
            </button>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-sm">
        {definition.fields.map((field) => {
          const value = selected.props[field.key];
          if (field.kind === 'boolean') {
            return (
              <label key={field.key} className="flex items-center justify-between gap-sm rounded-md border border-ivory/10 bg-surface/40 px-sm py-2">
                <span className="text-[11px] font-semibold text-muted">{field.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(value)}
                  onChange={(event) => onUpdate(selected.id, { [field.key]: event.target.checked })}
                  className="h-4 w-4 accent-[#C9A65B]"
                />
              </label>
            );
          }

          if (field.kind === 'select') {
            return (
              <Field key={field.key} label={field.label} hint={field.hint}>
                <select
                  value={rawValue(field, value)}
                  onChange={(event) => onUpdate(selected.id, { [field.key]: parseValue(field, event.target.value) })}
                  className={INPUT_CLASS}
                >
                  {field.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>
            );
          }

          if (field.kind === 'textarea' || field.kind === 'lines') {
            return (
              <Field key={field.key} label={field.label} hint={field.hint}>
                <textarea
                  value={rawValue(field, value)}
                  onChange={(event) => onUpdate(selected.id, { [field.key]: parseValue(field, event.target.value) })}
                  className={INPUT_CLASS}
                  rows={field.kind === 'lines' ? 4 : 3}
                  placeholder={field.placeholder}
                />
              </Field>
            );
          }

          if (field.kind === 'number') {
            return (
              <Field key={field.key} label={field.label} hint={field.hint}>
                <input
                  type="number"
                  value={rawValue(field, value)}
                  min={field.min}
                  max={field.max}
                  step={field.step ?? 1}
                  onChange={(event) => onUpdate(selected.id, { [field.key]: parseValue(field, event.target.value) })}
                  className={INPUT_CLASS}
                />
              </Field>
            );
          }

          return (
            <Field key={field.key} label={field.label} hint={field.hint}>
              <input
                type={field.kind === 'url' ? 'url' : 'text'}
                value={rawValue(field, value)}
                onChange={(event) => onUpdate(selected.id, { [field.key]: parseValue(field, event.target.value) })}
                className={INPUT_CLASS}
                placeholder={field.placeholder}
              />
              {selected.type === 'image' && field.key === 'src' ? (
                <span className="mt-xs block overflow-hidden rounded-sm border border-ivory/10">
                  <img
                    src={safeImageSrc(value)}
                    alt="Prévia da imagem"
                    className="h-20 w-full object-cover"
                  />
                </span>
              ) : null}
            </Field>
          );
        })}
      </div>

      <p className="rounded-md border border-ivory/10 bg-surface/40 p-xs text-[10px] leading-relaxed text-muted">
        Alterações são salvas automaticamente neste navegador em <span className="font-mono">culturali.studio.document.v1</span>.
      </p>
    </div>
  );
}
