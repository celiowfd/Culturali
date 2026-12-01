import { describe, expect, it } from 'vitest';
import { serializePage, validateBlock, validatePage } from './schemas';

const page = {
  id: 'page-home',
  title: 'Home institucional',
  slug: 'home-institucional',
  status: 'DRAFT',
  contentSchemaVersion: 1,
  blocks: [
    {
      id: 'hero-1',
      type: 'heroBanner',
      props: { title: 'Onde a cultura acontece.', theme: 'culturali-dark', alignment: 'left' },
    },
    {
      id: 'heading-1',
      type: 'heading',
      props: { text: 'Nossa missão', level: 'h2' },
    },
  ],
  seo: { metaTitle: 'Culturali', metaDescription: 'Cultura brasileira em um só lugar.', noindex: false },
  createdBy: 'user-1',
  updatedBy: 'user-1',
  createdAt: '2026-11-27T00:00:00.000Z',
  updatedAt: '2026-11-27T00:00:00.000Z',
};

describe('schemas do CMS', () => {
  it('aceita uma página válida com blocos registrados', () => {
    const validated = validatePage(page);
    expect(validated.blocks).toHaveLength(2);
    expect(validated.blocks[0].props.theme).toBe('culturali-dark');
  });

  it('rejeita tipo de bloco não registrado', () => {
    expect(() => validateBlock({ id: 'x', type: 'script', props: {} })).toThrow();
  });

  it('rejeita imagem sem texto alternativo', () => {
    expect(() => validateBlock({ id: 'img-1', type: 'image', props: { src: 'https://example.com/a.png' } })).toThrow();
  });

  it('rejeita versão de schema desconhecida', () => {
    expect(() => validatePage({ ...page, contentSchemaVersion: 2 })).toThrow();
  });

  it('rejeita meta description longa demais', () => {
    expect(() => validatePage({ ...page, seo: { ...page.seo, metaDescription: 'a'.repeat(200) } })).toThrow();
  });

  it('exige autorização explícita para evidências', () => {
    expect(() =>
      validateBlock({
        id: 'ev-1',
        type: 'evidenceShowcase',
        props: { evidenceIds: ['e1'], requireAuthorization: false },
      }),
    ).toThrow();
  });

  it('serializa de forma estável para revisões', () => {
    expect(serializePage(page as never)).toBe(serializePage(page as never));
  });
});
