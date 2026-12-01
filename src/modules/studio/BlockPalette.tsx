import { useMemo, useState } from 'react';
import { GripVertical, Search } from 'lucide-react';
import {
  EDITOR_BLOCK_CATALOG,
  EDITOR_CATEGORIES,
  type EditorBlockCategory,
} from './editor-catalog';
import { DND_NEW_BLOCK, type EditorBlockType } from './editor-types';

interface BlockPaletteProps {
  onAdd: (type: EditorBlockType) => void;
  onSetDragging: (value: boolean) => void;
}

export function BlockPalette({ onAdd, onSetDragging }: BlockPaletteProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<EditorBlockCategory | 'all'>('all');

  const blocks = useMemo(() => {
    const term = query.trim().toLowerCase();
    return Object.values(EDITOR_BLOCK_CATALOG).filter((definition) => {
      if (category !== 'all' && definition.category !== category) return false;
      if (!term) return true;
      return `${definition.name} ${definition.description} ${definition.type}`.toLowerCase().includes(term);
    });
  }, [category, query]);

  return (
    <div className="flex flex-col gap-sm">
      <div className="relative">
        <Search size={14} className="absolute left-sm top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="input w-full pl-8"
          placeholder="Buscar bloco..."
          aria-label="Buscar bloco do editor"
        />
      </div>

      <div className="flex flex-wrap gap-1" aria-label="Filtrar blocos por categoria">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className={`rounded-pill px-xs py-0.5 text-[10px] font-semibold ${
            category === 'all' ? 'bg-gold/20 text-gold-light border border-gold/40' : 'bg-surface/60 text-muted border border-ivory/10'
          }`}
        >
          Todos
        </button>
        {EDITOR_CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            className={`rounded-pill px-xs py-0.5 text-[10px] font-semibold ${
              category === item ? 'bg-gold/20 text-gold-light border border-gold/40' : 'bg-surface/60 text-muted border border-ivory/10'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-xs max-h-[420px] overflow-y-auto pr-1">
        {blocks.map((definition) => {
          const Icon = definition.icon;
          return (
            <button
              key={definition.type}
              type="button"
              draggable
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = 'copy';
                event.dataTransfer.setData(DND_NEW_BLOCK, definition.type);
                event.dataTransfer.setData('text/plain', definition.type);
                onSetDragging(true);
              }}
              onDragEnd={() => onSetDragging(false)}
              onClick={() => onAdd(definition.type)}
              className="group flex w-full cursor-grab items-start gap-sm rounded-md border border-ivory/10 bg-surface/40 p-sm text-left transition hover:border-gold/35 hover:bg-surface/70 active:cursor-grabbing"
              title={`Arraste ou clique para adicionar ${definition.name}`}
            >
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-gold/25 bg-gold/10 text-gold-light">
                <Icon size={14} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-label text-[11px] font-semibold text-ivory">{definition.name}</span>
                <span className="mt-0.5 block text-[10px] leading-snug text-muted">{definition.description}</span>
              </span>
              <GripVertical size={13} className="mt-1 shrink-0 text-muted/60 group-hover:text-gold-light" aria-hidden="true" />
            </button>
          );
        })}
        {blocks.length === 0 ? (
          <p className="rounded-md border border-ivory/10 bg-surface/40 p-sm text-[11px] text-muted">
            Nenhum bloco encontrado.
          </p>
        ) : null}
      </div>

      <p className="rounded-md border border-gold/20 bg-gold/[0.06] p-xs text-[10px] leading-snug text-gold-light/80">
        Arraste para o canvas ou clique para adicionar. Containers e colunas aceitam blocos dentro.
      </p>
    </div>
  );
}
