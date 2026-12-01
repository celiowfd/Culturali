import { z } from 'zod';
import type { CmsBlockType } from '@contracts/cms-contracts';

/**
 * Registro de blocos permitidos. Props são validadas por Zod antes de qualquer
 * serialização ou renderização. Conteúdo rico (richText) ainda exige sanitização
 * no renderer (CMS-03); este registro apenas impede propriedades arbitrárias.
 */
const base = {
  anchor: z.string().regex(/^[a-z0-9-]{1,64}$/).optional(),
  visibility: z.enum(['public', 'private']).default('public'),
};

const text = z.string().min(1).max(5000);
const label = z.string().min(1).max(120);
const url = z.string().url();
const theme = z.enum(['culturali-dark', 'culturali-light']);
const align = z.enum(['left', 'center', 'right']);
const width = z.enum(['full', 'content', 'wide']);

const youtubeUrl = url.refine((value) => {
  try {
    const parsed = new URL(value);
    const host = parsed.hostname.toLowerCase();
    const allowed = host === 'youtu.be' || host === 'youtube.com' || host === 'm.youtube.com' || host === 'www.youtube.com';
    const id = host === 'youtu.be' ? parsed.pathname.slice(1) : parsed.searchParams.get('v') ?? '';
    return allowed && /^[\w-]{11}$/.test(id);
  } catch {
    return false;
  }
}, 'URL do YouTube inválida.');

export const BLOCK_PROP_SCHEMAS = {
  heading: z.object({ text: label, level: z.enum(['h1', 'h2', 'h3']).default('h2'), align: align.default('left'), ...base }),
  paragraph: z.object({ text, align: align.default('left'), ...base }),
  richText: z.object({ html: z.string().min(1).max(20000), ...base }),
  image: z.object({ src: url, alt: label, caption: text.optional(), ...base }),
  button: z.object({ label, href: url, variant: z.enum(['primary', 'secondary']).default('primary'), ...base }),
  divider: z.object({ style: z.enum(['solid', 'dashed']).default('solid'), ...base }),
  spacer: z.object({ height: z.number().int().min(4).max(200), ...base }),
  icon: z.object({ name: z.string().regex(/^[a-z][a-z0-9-]{0,48}$/), size: z.number().int().min(12).max(96), ...base }),
  list: z.object({ items: z.array(label).min(1).max(50), ordered: z.boolean().default(false), ...base }),
  quote: z.object({ text, author: label.optional(), ...base }),
  section: z.object({ background: theme.optional(), width: width.default('content'), padding: z.number().int().min(0).max(200).default(24), ...base }),
  container: z.object({ maxWidth: z.number().int().min(320).max(1600).default(1120), ...base }),
  columns: z.object({ count: z.number().int().min(1).max(4).default(2), gap: z.number().int().min(0).max(64).default(16), ...base }),
  grid: z.object({ columns: z.number().int().min(1).max(6).default(3), gap: z.number().int().min(0).max(64).default(16), ...base }),
  card: z.object({ title: label, body: text.optional(), href: url.optional(), ...base }),
  modalTrigger: z.object({ label, targetId: z.string().min(1).max(64), ...base }),
  heroBanner: z.object({ title: label, subtitle: text.optional(), theme: theme.default('culturali-dark'), alignment: align.default('left'), ctaLabel: label.optional(), ctaHref: url.optional(), ...base }),
  gallery: z.object({ items: z.array(z.object({ src: url, alt: label })).min(1).max(50), ...base }),
  carousel: z.object({ items: z.array(z.object({ src: url, alt: label })).min(1).max(50), ...base }),
  youtubeVideo: z.object({ url: youtubeUrl, caption: text.optional(), ...base }),
  videoEmbed: z.object({ url: url.refine((value) => /youtube\.com|youtu\.be|vimeo\.com/i.test(value), 'Host de vídeo não autorizado.'), ...base }),
  audioPlayer: z.object({ src: url, title: label, ...base }),
  documentLink: z.object({ href: url, label, mimeType: z.enum(['application/pdf']).default('application/pdf'), ...base }),
  imageWithCaption: z.object({ src: url, alt: label, caption: text, ...base }),
  callToAction: z.object({ title: label, description: text.optional(), href: url, label, ...base }),
  newsletterForm: z.object({ consentText: label, placeholder: label.optional(), ...base }),
  contactForm: z.object({ fields: z.array(z.enum(['name', 'email', 'message'])).min(1), ...base }),
  testimonial: z.object({ quote: text, author: label, ...base }),
  statistics: z.object({ items: z.array(z.object({ label, value: label, unit: label.optional() })).min(1).max(12), ...base }),
  socialLinks: z.object({ items: z.array(z.object({ network: z.enum(['instagram', 'youtube', 'facebook', 'linkedin']), href: url })).min(1).max(12), ...base }),
  faq: z.object({ items: z.array(z.object({ question: label, answer: text })).min(1).max(30), ...base }),
  culturalAgentCard: z.object({ agentId: z.string().min(1).max(64), displayFields: z.array(z.enum(['displayName', 'agentTypes', 'territory', 'bio'])).min(1), ...base }),
  featuredProject: z.object({ projectId: z.string().min(1).max(64), showEvidence: z.boolean().default(false), ...base }),
  culturalEventsList: z.object({ territory: label.optional(), limit: z.number().int().min(1).max(24).default(6), ...base }),
  opportunityShowcase: z.object({ opportunityIds: z.array(z.string().min(1)).min(1).max(24), ...base }),
  culturalTerritory: z.object({ territoryId: z.string().min(1).max(64), showMap: z.boolean().default(false), ...base }),
  culturalManifestation: z.object({ manifestationId: z.string().min(1).max(64), rights: label, ...base }),
  portfolioGallery: z.object({ achievementIds: z.array(z.string().min(1)).min(1).max(50), ...base }),
  evidenceShowcase: z.object({ evidenceIds: z.array(z.string().min(1)).min(1).max(50), requireAuthorization: z.literal(true), ...base }),
  culturalTimeline: z.object({ items: z.array(z.object({ year: z.string().regex(/^\d{4}$/), title: label })).min(1).max(30), ...base }),
  partnersGrid: z.object({ items: z.array(z.object({ name: label, logo: url.optional() })).min(1).max(24), ...base }),
  culturalImpactIndicators: z.object({ items: z.array(z.object({ label, value: label, unit: label.optional() })).min(1).max(12), ...base }),
} satisfies Record<CmsBlockType, z.ZodTypeAny>;

export function getBlockPropSchema(type: CmsBlockType) {
  return BLOCK_PROP_SCHEMAS[type];
}
