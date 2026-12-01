import {
  AlignLeft,
  Boxes,
  Columns3,
  Hash,
  Heading1,
  Image as ImageIcon,
  LayoutGrid,
  List,
  MessageSquareQuote,
  Minus,
  MousePointerClick,
  MoveVertical,
  type LucideIcon,
} from 'lucide-react';
import { createEditorId, type EditorBlock, type EditorBlockType } from './editor-types';

export type EditorBlockCategory = 'Layout' | 'Básico' | 'Mídia' | 'Addons';

export const EDITOR_CATEGORIES: EditorBlockCategory[] = ['Layout', 'Básico', 'Mídia', 'Addons'];

export type EditorFieldKind = 'text' | 'textarea' | 'url' | 'number' | 'select' | 'lines' | 'boolean';

export interface EditorFieldOption {
  value: string;
  label: string;
}

export interface EditorField {
  key: string;
  label: string;
  kind: EditorFieldKind;
  hint?: string;
  placeholder?: string;
  options?: EditorFieldOption[];
  min?: number;
  max?: number;
  step?: number;
}

export interface EditorBlockDefinition {
  type: EditorBlockType;
  name: string;
  description: string;
  category: EditorBlockCategory;
  icon: LucideIcon;
  isContainer: boolean;
  defaults: Record<string, unknown>;
  fields: EditorField[];
}

export const EDITOR_CARD_ICONS = [
  'Sparkles',
  'Users',
  'Music',
  'Palette',
  'MapPin',
  'Calendar',
  'Leaf',
  'Camera',
] as const;

export type EditorCardIcon = (typeof EDITOR_CARD_ICONS)[number];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Placeholder local (SVG inline) para a demo não depender de rede externa. */
export function createImagePlaceholder(label = 'Imagem do projeto'): string {
  const safeLabel = escapeXml(label);
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675">',
    '<defs>',
    '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">',
    '<stop offset="0" stop-color="#0E1B2B"/>',
    '<stop offset="1" stop-color="#051321"/>',
    '</linearGradient>',
    '</defs>',
    '<rect width="1200" height="675" fill="url(#g)"/>',
    '<circle cx="970" cy="130" r="230" fill="#C9A65B" fill-opacity="0.12"/>',
    '<circle cx="190" cy="600" r="260" fill="#00FFFF" fill-opacity="0.06"/>',
    '<path d="M0 520 C 260 420, 420 620, 700 500 S 1020 380, 1200 470 V 675 H 0 Z" fill="#C9A65B" fill-opacity="0.08"/>',
    '<rect x="64" y="64" width="1072" height="547" rx="28" fill="none" stroke="#F7F3E9" stroke-opacity="0.16"/>',
    `<text x="96" y="330" fill="#F7F3E9" font-family="Georgia, serif" font-size="46">${safeLabel}</text>`,
    '<text x="96" y="382" fill="#C9A65B" font-family="Arial, sans-serif" font-size="20" letter-spacing="4">CULTURALI STUDIO</text>',
    '</svg>',
  ].join('');
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const alignOptions: EditorFieldOption[] = [
  { value: 'left', label: 'Esquerda' },
  { value: 'center', label: 'Centro' },
  { value: 'right', label: 'Direita' },
];

export const EDITOR_BLOCK_CATALOG: Record<EditorBlockType, EditorBlockDefinition> = {
  container: {
    type: 'container',
    name: 'Container',
    description: 'Área de layout que agrupa e organiza outros blocos.',
    category: 'Layout',
    icon: Boxes,
    isContainer: true,
    defaults: { background: 'none', padding: 28, gap: 16, maxWidth: 1120 },
    fields: [
      {
        key: 'background',
        label: 'Fundo',
        kind: 'select',
        options: [
          { value: 'none', label: 'Transparente' },
          { value: 'surface', label: 'Superfície' },
          { value: 'navy', label: 'Navy' },
          { value: 'gold', label: 'Dourado suave' },
        ],
      },
      { key: 'padding', label: 'Espaçamento interno', kind: 'number', min: 0, max: 96, step: 4 },
      { key: 'gap', label: 'Espaço entre blocos', kind: 'number', min: 0, max: 64, step: 4 },
      { key: 'maxWidth', label: 'Largura máxima', kind: 'number', min: 480, max: 1400, step: 40 },
    ],
  },
  columns: {
    type: 'columns',
    name: 'Colunas',
    description: 'Distribui os blocos internos em 2 ou 3 colunas.',
    category: 'Layout',
    icon: Columns3,
    isContainer: true,
    defaults: { count: 3, gap: 16 },
    fields: [
      { key: 'count', label: 'Número de colunas', kind: 'number', min: 2, max: 3, step: 1 },
      { key: 'gap', label: 'Espaço entre colunas', kind: 'number', min: 0, max: 48, step: 4 },
    ],
  },
  heading: {
    type: 'heading',
    name: 'Título',
    description: 'Cabeçalho com sobrancelha, nível e alinhamento.',
    category: 'Básico',
    icon: Heading1,
    isContainer: false,
    defaults: { eyebrow: '', text: 'Título do bloco', level: 'h2', align: 'left', tone: 'ivory' },
    fields: [
      { key: 'eyebrow', label: 'Sobrancelha', kind: 'text', placeholder: 'Ex.: PROJETO CULTURAL' },
      { key: 'text', label: 'Texto', kind: 'textarea' },
      {
        key: 'level',
        label: 'Nível',
        kind: 'select',
        options: [
          { value: 'h1', label: 'H1 — título principal' },
          { value: 'h2', label: 'H2 — seção' },
          { value: 'h3', label: 'H3 — subseção' },
        ],
      },
      { key: 'align', label: 'Alinhamento', kind: 'select', options: alignOptions },
      {
        key: 'tone',
        label: 'Tom',
        kind: 'select',
        options: [
          { value: 'ivory', label: 'Marfim' },
          { value: 'gold', label: 'Dourado' },
          { value: 'muted', label: 'Suave' },
        ],
      },
    ],
  },
  paragraph: {
    type: 'paragraph',
    name: 'Texto',
    description: 'Parágrafo editorial com tamanho e alinhamento.',
    category: 'Básico',
    icon: AlignLeft,
    isContainer: false,
    defaults: {
      text: 'Descreva aqui a história, o propósito ou os detalhes deste projeto cultural.',
      align: 'left',
      size: 'md',
    },
    fields: [
      { key: 'text', label: 'Conteúdo', kind: 'textarea' },
      { key: 'align', label: 'Alinhamento', kind: 'select', options: alignOptions },
      {
        key: 'size',
        label: 'Tamanho',
        kind: 'select',
        options: [
          { value: 'sm', label: 'Pequeno' },
          { value: 'md', label: 'Médio' },
          { value: 'lg', label: 'Grande' },
        ],
      },
    ],
  },
  button: {
    type: 'button',
    name: 'Botão',
    description: 'Chamada para ação com variantes visuais.',
    category: 'Básico',
    icon: MousePointerClick,
    isContainer: false,
    defaults: {
      label: 'Saiba mais',
      href: 'https://culturali.example/projetos',
      variant: 'primary',
      align: 'left',
    },
    fields: [
      { key: 'label', label: 'Rótulo', kind: 'text' },
      { key: 'href', label: 'Link', kind: 'url', hint: 'Na demo o link não navega.' },
      {
        key: 'variant',
        label: 'Variante',
        kind: 'select',
        options: [
          { value: 'primary', label: 'Primário (dourado)' },
          { value: 'secondary', label: 'Secundário (contorno)' },
          { value: 'ghost', label: 'Fantasma (texto)' },
        ],
      },
      { key: 'align', label: 'Alinhamento', kind: 'select', options: alignOptions },
    ],
  },
  image: {
    type: 'image',
    name: 'Imagem',
    description: 'Imagem com proporção, texto alternativo e legenda.',
    category: 'Mídia',
    icon: ImageIcon,
    isContainer: false,
    defaults: {
      src: createImagePlaceholder('Projeto cultural'),
      alt: 'Imagem ilustrativa do projeto cultural',
      caption: 'Registro do projeto · acervo demonstrativo',
      ratio: '16/9',
    },
    fields: [
      { key: 'src', label: 'URL da imagem', kind: 'url', hint: 'Aceita https: e data:image.' },
      { key: 'alt', label: 'Texto alternativo', kind: 'text' },
      { key: 'caption', label: 'Legenda', kind: 'text' },
      {
        key: 'ratio',
        label: 'Proporção',
        kind: 'select',
        options: [
          { value: '16/9', label: '16:9 — panorâmica' },
          { value: '4/3', label: '4:3 — editorial' },
          { value: '3/2', label: '3:2 — fotografia' },
          { value: '1/1', label: '1:1 — quadrada' },
        ],
      },
    ],
  },
  card: {
    type: 'card',
    name: 'Cartão com ícone',
    description: 'Bloco de destaque com ícone, título e descrição.',
    category: 'Addons',
    icon: LayoutGrid,
    isContainer: false,
    defaults: {
      icon: 'Sparkles',
      title: 'Curadoria assistida',
      body: 'Organize referências, evidências e narrativas em um só lugar.',
      href: '',
    },
    fields: [
      {
        key: 'icon',
        label: 'Ícone',
        kind: 'select',
        options: EDITOR_CARD_ICONS.map((icon) => ({ value: icon, label: icon })),
      },
      { key: 'title', label: 'Título', kind: 'text' },
      { key: 'body', label: 'Descrição', kind: 'textarea' },
      { key: 'href', label: 'Link opcional', kind: 'url' },
    ],
  },
  stat: {
    type: 'stat',
    name: 'Contador',
    description: 'Indicador numérico com rótulo e afixos.',
    category: 'Addons',
    icon: Hash,
    isContainer: false,
    defaults: { prefix: '+', value: '120', suffix: '', label: 'Agentes culturais alcançados' },
    fields: [
      { key: 'prefix', label: 'Prefixo', kind: 'text' },
      { key: 'value', label: 'Valor', kind: 'text' },
      { key: 'suffix', label: 'Sufixo', kind: 'text' },
      { key: 'label', label: 'Rótulo', kind: 'text' },
    ],
  },
  testimonial: {
    type: 'testimonial',
    name: 'Depoimento',
    description: 'Citação com autoria e função.',
    category: 'Addons',
    icon: MessageSquareQuote,
    isContainer: false,
    defaults: {
      quote: 'O Culturali transformou a forma como organizamos nossas evidências e contamos a história do projeto.',
      author: 'Marina Costa',
      role: 'Produtora cultural · Coletivo Orla',
    },
    fields: [
      { key: 'quote', label: 'Depoimento', kind: 'textarea' },
      { key: 'author', label: 'Autoria', kind: 'text' },
      { key: 'role', label: 'Função / organização', kind: 'text' },
    ],
  },
  list: {
    type: 'list',
    name: 'Lista',
    description: 'Lista de marcadores ou numerada, uma linha por item.',
    category: 'Básico',
    icon: List,
    isContainer: false,
    defaults: { items: ['Primeiro item da lista', 'Segundo item da lista'], ordered: false },
    fields: [
      { key: 'items', label: 'Itens', kind: 'lines', hint: 'Um item por linha.' },
      { key: 'ordered', label: 'Numerada', kind: 'boolean' },
    ],
  },
  divider: {
    type: 'divider',
    name: 'Divisor',
    description: 'Linha de separação entre conteúdos.',
    category: 'Básico',
    icon: Minus,
    isContainer: false,
    defaults: { style: 'solid' },
    fields: [
      {
        key: 'style',
        label: 'Estilo',
        kind: 'select',
        options: [
          { value: 'solid', label: 'Sólida' },
          { value: 'dashed', label: 'Tracejada' },
        ],
      },
    ],
  },
  spacer: {
    type: 'spacer',
    name: 'Espaçador',
    description: 'Espaço vertical entre blocos.',
    category: 'Básico',
    icon: MoveVertical,
    isContainer: false,
    defaults: { height: 32 },
    fields: [{ key: 'height', label: 'Altura', kind: 'number', min: 8, max: 160, step: 4 }],
  },
};

export function getEditorDefinition(type: EditorBlockType): EditorBlockDefinition {
  return EDITOR_BLOCK_CATALOG[type];
}

function cloneDefaults(defaults: Record<string, unknown>): Record<string, unknown> {
  return JSON.parse(JSON.stringify(defaults)) as Record<string, unknown>;
}

export function createBlock(
  type: EditorBlockType,
  overrides: Record<string, unknown> = {},
  id?: string,
): EditorBlock {
  const definition = getEditorDefinition(type);
  return {
    id: id ?? createEditorId('blk'),
    type,
    props: { ...cloneDefaults(definition.defaults), ...overrides },
  };
}
