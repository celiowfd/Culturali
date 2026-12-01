import { z } from 'zod';
import {
  EDITOR_SCHEMA_VERSION,
  EDITOR_BLOCK_TYPES,
  type EditorBlock,
  type EditorBlockType,
  type EditorDocument,
} from './editor-types';
import { EDITOR_CARD_ICONS } from './editor-catalog';

const align = z.enum(['left', 'center', 'right']);
const baseText = z.string().min(1).max(5000);
const optionalText = z.string().max(5000).optional();
const optionalUrl = z.union([z.literal(''), z.string().url()]).optional();

const containerSchema = z.object({
  background: z.enum(['none', 'surface', 'navy', 'gold']).default('none'),
  padding: z.number().int().min(0).max(96).default(28),
  gap: z.number().int().min(0).max(64).default(16),
  maxWidth: z.number().int().min(480).max(1400).default(1120),
});

const columnsSchema = z.object({
  count: z.number().int().min(2).max(3).default(3),
  gap: z.number().int().min(0).max(48).default(16),
});

const headingSchema = z.object({
  eyebrow: z.string().max(120).default(''),
  text: baseText,
  level: z.enum(['h1', 'h2', 'h3']).default('h2'),
  align: align.default('left'),
  tone: z.enum(['ivory', 'gold', 'muted']).default('ivory'),
});

const paragraphSchema = z.object({
  text: baseText,
  align: align.default('left'),
  size: z.enum(['sm', 'md', 'lg']).default('md'),
});

const buttonSchema = z.object({
  label: z.string().min(1).max(120),
  href: z.string().url(),
  variant: z.enum(['primary', 'secondary', 'ghost']).default('primary'),
  align: align.default('left'),
});

const imageSchema = z.object({
  src: z.string().url(),
  alt: z.string().min(1).max(300),
  caption: z.string().max(500).default(''),
  ratio: z.enum(['16/9', '4/3', '3/2', '1/1']).default('16/9'),
});

const cardSchema = z.object({
  icon: z.enum(EDITOR_CARD_ICONS).default('Sparkles'),
  title: z.string().min(1).max(120),
  body: z.string().min(1).max(2000),
  href: optionalUrl,
});

const statSchema = z.object({
  prefix: z.string().max(12).default(''),
  value: z.string().min(1).max(24),
  suffix: z.string().max(12).default(''),
  label: z.string().min(1).max(160),
});

const testimonialSchema = z.object({
  quote: baseText,
  author: z.string().min(1).max(120),
  role: optionalText,
});

const listSchema = z.object({
  items: z.array(z.string().min(1).max(300)).min(1).max(50),
  ordered: z.boolean().default(false),
});

const dividerSchema = z.object({
  style: z.enum(['solid', 'dashed']).default('solid'),
});

const spacerSchema = z.object({
  height: z.number().int().min(8).max(160).default(32),
});

export const EDITOR_PROP_SCHEMAS = {
  container: containerSchema,
  columns: columnsSchema,
  heading: headingSchema,
  paragraph: paragraphSchema,
  button: buttonSchema,
  image: imageSchema,
  card: cardSchema,
  stat: statSchema,
  testimonial: testimonialSchema,
  list: listSchema,
  divider: dividerSchema,
  spacer: spacerSchema,
} satisfies Record<EditorBlockType, z.ZodTypeAny>;

export function getEditorPropSchema(type: EditorBlockType): z.ZodTypeAny {
  return EDITOR_PROP_SCHEMAS[type];
}

export const editorBlockBaseSchema: z.ZodType<EditorBlock> = z.lazy(() =>
  z.object({
    id: z.string().regex(/^[a-zA-Z0-9-]{1,64}$/),
    type: z.enum(EDITOR_BLOCK_TYPES),
    props: z.record(z.string(), z.unknown()),
    children: z.array(editorBlockBaseSchema).max(300).optional(),
  }),
);

export const editorDocumentBaseSchema = z.object({
  schemaVersion: z.literal(EDITOR_SCHEMA_VERSION),
  id: z.string().min(1).max(64),
  title: z.string().min(1).max(200),
  blocks: z.array(editorBlockBaseSchema).max(500),
  updatedAt: z.string().min(1),
});

export function validateEditorBlock(value: unknown): EditorBlock {
  const block = editorBlockBaseSchema.parse(value);
  const props = getEditorPropSchema(block.type).parse(block.props) as Record<string, unknown>;
  const children = block.children ? block.children.map(validateEditorBlock) : undefined;
  return { ...block, props, ...(children ? { children } : {}) };
}

export function validateEditorDocument(value: unknown): EditorDocument {
  const document = editorDocumentBaseSchema.parse(value);
  return {
    ...document,
    blocks: document.blocks.map(validateEditorBlock),
  };
}
