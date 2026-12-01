import type { ReactNode } from 'react';
import {
  Calendar,
  Camera,
  Leaf,
  MapPin,
  Music,
  Palette,
  Sparkles,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { EditorBlock, EditorDevice } from './editor-types';

const ALIGN_CLASS = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
} as const;

const TONE_CLASS = {
  ivory: 'text-ivory',
  gold: 'text-gold-light',
  muted: 'text-muted',
} as const;

const CONTAINER_BACKGROUND = {
  none: '',
  surface: 'border border-ivory/10 bg-white/[0.035]',
  navy: 'border border-ivory/10 bg-midnight/70',
  gold: 'border border-gold/25 bg-gold/[0.065]',
} as const;

const IMAGE_RATIO = {
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '3/2': 'aspect-[3/2]',
  '1/1': 'aspect-square',
} as const;

const CARD_ICONS: Record<string, LucideIcon> = {
  Sparkles,
  Users,
  Music,
  Palette,
  MapPin,
  Calendar,
  Leaf,
  Camera,
};

export function safeHref(value: unknown): string {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw) return '#';
  try {
    const url = new URL(raw);
    return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? raw : '#';
  } catch {
    return '#';
  }
}

export function safeImageSrc(value: unknown): string {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (raw.startsWith('data:image/')) return raw;
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' ? raw : '';
  } catch {
    return '';
  }
}

function alignOf(value: unknown): keyof typeof ALIGN_CLASS {
  return value === 'center' || value === 'right' ? value : 'left';
}

function textOf(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function numberValue(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export interface BlockRendererProps {
  block: EditorBlock;
  device?: EditorDevice;
  editing?: boolean;
  childrenRenderer?: (children: EditorBlock[], parentId: string) => ReactNode;
}

export function BlockRenderer({ block, device = 'desktop', editing = false, childrenRenderer }: BlockRendererProps) {
  const props = block.props;

  switch (block.type) {
    case 'container': {
      const background = CONTAINER_BACKGROUND[
        props.background === 'surface' || props.background === 'navy' || props.background === 'gold'
          ? props.background
          : 'none'
      ];
      const padding = numberValue(props.padding, 28);
      const gap = numberValue(props.gap, 16);
      const maxWidth = numberValue(props.maxWidth, 1120);
      const children = block.children ?? [];
      return (
        <section
          className={`w-full rounded-card ${background}`}
          style={{ padding, maxWidth: `${maxWidth}px`, margin: '0 auto' }}
          data-block-type="container"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap }}>
            {childrenRenderer ? (
              childrenRenderer(children, block.id)
            ) : (
              children.map((child) => <BlockRenderer key={child.id} block={child} device={device} editing={false} />)
            )}
          </div>
        </section>
      );
    }

    case 'columns': {
      const count = Math.max(1, Math.min(3, numberValue(props.count, 3)));
      const gap = numberValue(props.gap, 16);
      const children = block.children ?? [];
      if (childrenRenderer) {
        return <>{childrenRenderer(children, block.id)}</>;
      }
      return (
        <div
          className="grid w-full"
          style={{ gridTemplateColumns: device === 'mobile' ? '1fr' : `repeat(${count}, minmax(0, 1fr))`, gap }}
          data-block-type="columns"
        >
          {children.map((child) => (
            <BlockRenderer key={child.id} block={child} device={device} editing={false} />
          ))}
        </div>
      );
    }

    case 'heading': {
      const level = props.level === 'h1' || props.level === 'h3' ? props.level : 'h2';
      const Tag = level;
      const size = level === 'h1' ? 'text-3xl sm:text-4xl' : level === 'h2' ? 'text-2xl sm:text-3xl' : 'text-xl';
      const tone = TONE_CLASS[
        props.tone === 'gold' || props.tone === 'muted' ? props.tone : 'ivory'
      ];
      const eyebrow = textOf(props.eyebrow).trim();
      return (
        <div className={ALIGN_CLASS[alignOf(props.align)]} data-block-type="heading">
          {eyebrow ? (
            <p className="mb-xs font-label text-[10px] uppercase tracking-[0.24em] text-gold-light">{eyebrow}</p>
          ) : null}
          <Tag className={`font-display font-bold leading-tight ${size} ${tone}`}>{textOf(props.text, 'Título')}</Tag>
        </div>
      );
    }

    case 'paragraph': {
      const size =
        props.size === 'sm' ? 'text-body-sm' : props.size === 'lg' ? 'text-body-md sm:text-[16px]' : 'text-body-md';
      return (
        <p
          className={`whitespace-pre-line leading-relaxed text-ivory/80 ${size} ${ALIGN_CLASS[alignOf(props.align)]}`}
          data-block-type="paragraph"
        >
          {textOf(props.text)}
        </p>
      );
    }

    case 'button': {
      const variant =
        props.variant === 'secondary'
          ? 'border border-gold/45 text-gold-light hover:bg-gold/10'
          : props.variant === 'ghost'
            ? 'text-ivory/80 underline underline-offset-4 hover:text-ivory'
            : 'gold-gradient text-midnight hover:brightness-110';
      return (
        <div className={ALIGN_CLASS[alignOf(props.align)]} data-block-type="button">
          <a
            href={safeHref(props.href)}
            onClick={(event) => event.preventDefault()}
            className={`tap inline-flex items-center gap-xs rounded-btn px-md py-sm font-label text-label-sm transition ${variant}`}
            aria-disabled={safeHref(props.href) === '#'}
          >
            {textOf(props.label, 'Saiba mais')}
          </a>
        </div>
      );
    }

    case 'image': {
      const src = safeImageSrc(props.src);
      const caption = textOf(props.caption).trim();
      return (
        <figure className="w-full" data-block-type="image">
          <div
            className={`overflow-hidden rounded-card border border-ivory/10 bg-surface ${
              IMAGE_RATIO[props.ratio === '4/3' || props.ratio === '3/2' || props.ratio === '1/1' ? props.ratio : '16/9']
            }`}
          >
            {src ? (
              <img src={src} alt={textOf(props.alt, 'Imagem do projeto')} className="h-full w-full object-cover" loading="lazy" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-surface to-midnight text-[11px] text-muted">
                Imagem indisponível
              </div>
            )}
          </div>
          {caption ? <figcaption className="mt-xs text-[11px] text-muted">{caption}</figcaption> : null}
        </figure>
      );
    }

    case 'card': {
      const Icon = CARD_ICONS[textOf(props.icon, 'Sparkles')] ?? Sparkles;
      const href = safeHref(props.href);
      return (
        <article
          className="flex h-full flex-col gap-sm rounded-card border border-ivory/10 bg-white/[0.035] p-lg"
          data-block-type="card"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-md border border-gold/35 bg-gold/10 text-gold-light">
            <Icon size={18} aria-hidden="true" />
          </span>
          <h3 className="font-headline text-headline-sm text-ivory">{textOf(props.title, 'Card')}</h3>
          <p className="text-body-sm leading-relaxed text-ivory/70">{textOf(props.body)}</p>
          {href !== '#' ? (
            <span className="mt-auto pt-xs font-label text-[11px] text-gold-light">Saiba mais →</span>
          ) : null}
        </article>
      );
    }

    case 'stat': {
      return (
        <div
          className="rounded-card border border-gold/25 bg-gold/[0.06] p-lg text-left"
          data-block-type="stat"
        >
          <div className="font-display text-3xl font-bold leading-none text-gold-light">
            {textOf(props.prefix)}
            {textOf(props.value, '0')}
            {textOf(props.suffix)}
          </div>
          <div className="mt-sm text-body-sm text-ivory/70">{textOf(props.label)}</div>
        </div>
      );
    }

    case 'testimonial': {
      return (
        <figure
          className="rounded-card border border-gold/25 bg-midnight/50 p-lg"
          data-block-type="testimonial"
        >
          <div className="font-display text-4xl leading-none text-gold/60" aria-hidden="true">
            “
          </div>
          <blockquote className="mt-sm text-body-md italic leading-relaxed text-ivory/85">
            {textOf(props.quote)}
          </blockquote>
          <figcaption className="mt-sm text-[11px] text-muted">
            <span className="font-semibold text-ivory/80">{textOf(props.author, 'Autoria')}</span>
            {textOf(props.role).trim() ? ` · ${textOf(props.role)}` : ''}
          </figcaption>
        </figure>
      );
    }

    case 'list': {
      const items = Array.isArray(props.items)
        ? props.items.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        : [];
      const ListTag = props.ordered ? 'ol' : 'ul';
      return (
        <div className={ALIGN_CLASS[alignOf(props.align)]} data-block-type="list">
          {items.length ? (
            <ListTag className={`space-y-xs pl-lg text-body-sm text-ivory/80 ${props.ordered ? 'list-decimal' : 'list-disc'}`}>
              {items.map((item, index) => (
                <li key={`${item}-${index}`} className="marker:text-gold">
                  {item}
                </li>
              ))}
            </ListTag>
          ) : (
            <p className="text-[11px] text-muted">Nenhum item na lista.</p>
          )}
        </div>
      );
    }

    case 'divider':
      return (
        <div
          className={`w-full border-t ${props.style === 'dashed' ? 'border-dashed' : 'border-solid'} border-ivory/15`}
          data-block-type="divider"
        />
      );

    case 'spacer':
      return (
        <div
          style={{ height: `${Math.max(8, Math.min(160, numberValue(props.height, 32)))}px` }}
          aria-hidden="true"
          data-block-type="spacer"
        />
      );

    default:
      return editing ? <p className="text-[11px] text-muted">Bloco não suportado.</p> : null;
  }
}
