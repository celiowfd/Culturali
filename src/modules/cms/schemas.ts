import { z } from 'zod';
import {
  CMS_BLOCK_TYPES,
  CMS_CONTENT_SCHEMA_VERSION,
  CMS_PAGE_STATUSES,
  type CmsBlock,
  type CmsPage,
} from '@contracts/cms-contracts';
import { getBlockPropSchema } from './blocks';

export const seoSchema = z.object({
  metaTitle: z.string().min(1).max(60),
  metaDescription: z.string().min(1).max(160),
  canonical: z.string().url().optional(),
  ogImage: z.string().url().optional(),
  noindex: z.boolean().default(false),
  structuredData: z.record(z.string(), z.unknown()).optional(),
});

export const blockBaseSchema = z.object({
  id: z.string().regex(/^[a-zA-Z0-9-]{1,64}$/),
  type: z.enum(CMS_BLOCK_TYPES),
  props: z.record(z.string(), z.unknown()),
  children: z.array(z.unknown()).optional(),
});

export const pageSchema = z.object({
  id: z.string().min(1).max(64),
  title: z.string().min(1).max(200),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  status: z.enum(CMS_PAGE_STATUSES),
  templateId: z.string().min(1).max(64).optional(),
  contentSchemaVersion: z.literal(CMS_CONTENT_SCHEMA_VERSION),
  blocks: z.array(blockBaseSchema).max(500),
  seo: seoSchema,
  createdBy: z.string().min(1),
  updatedBy: z.string().min(1),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
  publishedAt: z.string().min(1).optional(),
});

export function validateBlock(value: unknown): CmsBlock {
  const block = blockBaseSchema.parse(value);
  const props = getBlockPropSchema(block.type).parse(block.props) as Record<string, unknown>;
  const children = block.children ? block.children.map(validateBlock) : undefined;
  return { ...block, props, children };
}

export function validatePage(value: unknown): CmsPage {
  const page = pageSchema.parse(value);
  return { ...page, blocks: page.blocks.map(validateBlock) } as CmsPage;
}

/** Serialização estável para revisões: chaves ordenadas e conteúdo validado. */
export function serializePage(page: CmsPage): string {
  const validated = validatePage(page);
  return JSON.stringify(validated, Object.keys(validated).sort());
}
