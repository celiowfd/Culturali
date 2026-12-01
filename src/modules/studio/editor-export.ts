import {
  CMS_CONTENT_SCHEMA_VERSION,
  type CmsBlock,
  type CmsPage,
} from '@contracts/cms-contracts';
import { validatePage } from '@/modules/cms/schemas';
import type { EditorBlock, EditorDocument } from './editor-types';

function numberValue(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function stringValue(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function slugify(value: string): string {
  const slug = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return slug || 'pagina-cultural';
}

/** Converte o modelo do editor para o contrato CMS existente (CMS-01/CMS-02). */
export function toCmsBlock(block: EditorBlock): CmsBlock {
  switch (block.type) {
    case 'container':
      return {
        id: block.id,
        type: 'container',
        props: { maxWidth: Math.min(1600, Math.max(320, numberValue(block.props.maxWidth, 1120))) },
        children: (block.children ?? []).map(toCmsBlock),
      };
    case 'columns':
      return {
        id: block.id,
        type: 'columns',
        props: {
          count: Math.min(4, Math.max(1, numberValue(block.props.count, 2))),
          gap: Math.min(64, Math.max(0, numberValue(block.props.gap, 16))),
        },
        children: (block.children ?? []).map(toCmsBlock),
      };
    case 'heading':
      return {
        id: block.id,
        type: 'heading',
        props: {
          text: stringValue(block.props.text, 'Título').slice(0, 5000) || 'Título',
          level: block.props.level === 'h1' || block.props.level === 'h3' ? block.props.level : 'h2',
          align: block.props.align === 'center' || block.props.align === 'right' ? block.props.align : 'left',
        },
      };
    case 'paragraph':
      return {
        id: block.id,
        type: 'paragraph',
        props: {
          text: stringValue(block.props.text, 'Texto').slice(0, 5000) || 'Texto',
          align: block.props.align === 'center' || block.props.align === 'right' ? block.props.align : 'left',
        },
      };
    case 'button':
      return {
        id: block.id,
        type: 'button',
        props: {
          label: stringValue(block.props.label, 'Saiba mais').slice(0, 120) || 'Saiba mais',
          href: stringValue(block.props.href, 'https://culturali.example/'),
          variant: block.props.variant === 'secondary' ? 'secondary' : 'primary',
        },
      };
    case 'image': {
      const caption = stringValue(block.props.caption).slice(0, 5000);
      return {
        id: block.id,
        type: 'image',
        props: {
          src: stringValue(block.props.src, 'https://culturali.example/imagem.svg'),
          alt: (stringValue(block.props.alt, 'Imagem do projeto').slice(0, 120) || 'Imagem do projeto'),
          ...(caption ? { caption } : {}),
        },
      };
    }
    case 'card': {
      const href = stringValue(block.props.href);
      const body = stringValue(block.props.body).slice(0, 5000);
      return {
        id: block.id,
        type: 'card',
        props: {
          title: stringValue(block.props.title, 'Card').slice(0, 120) || 'Card',
          ...(body ? { body } : {}),
          ...(href ? { href } : {}),
        },
      };
    }
    case 'stat':
      return {
        id: block.id,
        type: 'statistics',
        props: {
          items: [
            {
              label: stringValue(block.props.label, 'Indicador').slice(0, 120) || 'Indicador',
              value: `${stringValue(block.props.prefix)}${stringValue(block.props.value)}${stringValue(block.props.suffix)}`.slice(0, 120) || '0',
            },
          ],
        },
      };
    case 'testimonial':
      return {
        id: block.id,
        type: 'testimonial',
        props: {
          quote: stringValue(block.props.quote, 'Depoimento').slice(0, 5000) || 'Depoimento',
          author: stringValue(block.props.author, 'Autoria').slice(0, 120) || 'Autoria',
        },
      };
    case 'list': {
      const items = Array.isArray(block.props.items)
        ? block.props.items
            .map((item) => stringValue(item).slice(0, 120))
            .filter(Boolean)
            .slice(0, 50)
        : [];
      return {
        id: block.id,
        type: 'list',
        props: { items: items.length ? items : ['Item'], ordered: Boolean(block.props.ordered) },
      };
    }
    case 'divider':
      return {
        id: block.id,
        type: 'divider',
        props: { style: block.props.style === 'dashed' ? 'dashed' : 'solid' },
      };
    case 'spacer':
      return {
        id: block.id,
        type: 'spacer',
        props: { height: Math.min(200, Math.max(4, numberValue(block.props.height, 32))) },
      };
  }
}

export function toCmsBlocks(blocks: EditorBlock[]): CmsBlock[] {
  return blocks.map(toCmsBlock);
}

export function toCmsPage(document: EditorDocument): CmsPage {
  return {
    id: document.id,
    title: document.title.slice(0, 200) || 'Página cultural',
    slug: slugify(document.title),
    status: 'DRAFT',
    contentSchemaVersion: CMS_CONTENT_SCHEMA_VERSION,
    blocks: toCmsBlocks(document.blocks),
    seo: {
      metaTitle: (document.title.slice(0, 60) || 'Página cultural').trim(),
      metaDescription:
        'Rascunho exportado do editor visual demonstrativo do Culturali Studio.'.slice(0, 160),
      noindex: true,
    },
    createdBy: 'demo-editor',
    updatedBy: 'demo-editor',
    createdAt: document.updatedAt,
    updatedAt: document.updatedAt,
  };
}

export function createCmsExportJson(document: EditorDocument): string {
  return JSON.stringify(validatePage(toCmsPage(document)), null, 2);
}
