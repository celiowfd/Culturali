// Contratos do Culturali Studio (ADR-0005) e persistência (ADR-0008).
// Tipos puros; validação em runtime em src/modules/cms/schemas.ts.

export const CMS_PAGE_STATUSES = ['DRAFT', 'REVIEW', 'APPROVED', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED'] as const;
export type CmsPageStatus = (typeof CMS_PAGE_STATUSES)[number];

export const CMS_CONTENT_SCHEMA_VERSION = 1;

export const CMS_BLOCK_TYPES = [
  'heading',
  'paragraph',
  'richText',
  'image',
  'button',
  'divider',
  'spacer',
  'icon',
  'list',
  'quote',
  'section',
  'container',
  'columns',
  'grid',
  'card',
  'modalTrigger',
  'heroBanner',
  'gallery',
  'carousel',
  'youtubeVideo',
  'videoEmbed',
  'audioPlayer',
  'documentLink',
  'imageWithCaption',
  'callToAction',
  'newsletterForm',
  'contactForm',
  'testimonial',
  'statistics',
  'socialLinks',
  'faq',
  'culturalAgentCard',
  'featuredProject',
  'culturalEventsList',
  'opportunityShowcase',
  'culturalTerritory',
  'culturalManifestation',
  'portfolioGallery',
  'evidenceShowcase',
  'culturalTimeline',
  'partnersGrid',
  'culturalImpactIndicators',
] as const;

export type CmsBlockType = (typeof CMS_BLOCK_TYPES)[number];

export interface CmsBlock {
  id: string;
  type: CmsBlockType;
  props: Record<string, unknown>;
  children?: CmsBlock[];
}

export interface CmsSeo {
  metaTitle: string;
  metaDescription: string;
  canonical?: string;
  ogImage?: string;
  noindex: boolean;
  structuredData?: Record<string, unknown>;
}

export interface CmsPage {
  id: string;
  title: string;
  slug: string;
  status: CmsPageStatus;
  templateId?: string;
  contentSchemaVersion: number;
  blocks: CmsBlock[];
  seo: CmsSeo;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface CmsPageRevision {
  id: string;
  pageId: string;
  version: number;
  contentSchemaVersion: number;
  contentJson: string;
  createdBy: string;
  createdAt: string;
}

export interface CmsTemplate {
  id: string;
  name: string;
  category: string;
  contentSchemaVersion: number;
  layoutJson: string;
  status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
}

export type CmsMediaVisibility = 'public' | 'authorized' | 'private';

export interface CmsMedia {
  id: string;
  assetReference: string;
  title: string;
  altText: string;
  rights: string;
  visibility: CmsMediaVisibility;
  mimeType?: string;
  sizeBytes?: number;
}

export interface CmsPublication {
  id: string;
  pageId: string;
  revisionId: string;
  state: 'DRAFT' | 'PENDING_REVIEW' | 'APPROVED' | 'SCHEDULED' | 'PUBLISHED' | 'UNPUBLISHED' | 'ARCHIVED';
  approvedBy?: string;
  publishedAt?: string;
}

export interface CmsAuditEvent {
  id: string;
  actorId: string;
  action: string;
  targetId: string;
  targetVersion?: number;
  reason?: string;
  occurredAt: string;
}
