import { createBlock } from './editor-catalog';
import { createEditorId, EDITOR_SCHEMA_VERSION, type EditorBlock, type EditorDocument } from './editor-types';

function container(props: Record<string, unknown>, children: EditorBlock[]): EditorBlock {
  return { ...createBlock('container', props), children };
}

export function createStarterDocument(): EditorDocument {
  const cards = createBlock('columns', { count: 3, gap: 16 }, createEditorId('blk'));
  cards.children = [
    createBlock('card', {
      icon: 'Sparkles',
      title: 'Curadoria assistida',
      body: 'Reúna referências, evidências e narrativas do projeto em uma linha editorial clara.',
      href: '',
    }),
    createBlock('card', {
      icon: 'Users',
      title: 'Rede cultural',
      body: 'Conecte agentes, territórios e parceiros com contexto e consentimento.',
      href: '',
    }),
    createBlock('card', {
      icon: 'Music',
      title: 'Circulação',
      body: 'Organize shows, oficinas e ações formativas em um único calendário.',
      href: '',
    }),
  ];

  const hero = container({ background: 'navy', padding: 32, gap: 16, maxWidth: 1120 }, [
    createBlock('heading', {
      eyebrow: 'PROJETO CULTURAL · 2026',
      text: 'Palco & Fomento',
      level: 'h1',
      align: 'left',
      tone: 'ivory',
    }),
    createBlock('paragraph', {
      text: 'Um projeto de circulação musical que conecta artistas, territórios e públicos. Edite os containers abaixo para construir a página do projeto.',
      align: 'left',
      size: 'lg',
    }),
    cards,
    createBlock('button', {
      label: 'Conhecer a programação',
      href: 'https://culturali.example/agenda',
      variant: 'primary',
      align: 'left',
    }),
  ]);

  const feature = container({ background: 'surface', padding: 28, gap: 16, maxWidth: 1120 }, [
    createBlock('heading', {
      eyebrow: 'DESTAQUE',
      text: 'Uma narrativa construída com evidências',
      level: 'h2',
      align: 'left',
      tone: 'gold',
    }),
    createBlock('image', {
      alt: 'Registro ilustrativo de apresentação cultural',
      caption: 'Registro do projeto · acervo demonstrativo',
      ratio: '16/9',
    }),
    createBlock('testimonial', {
      quote: 'O Culturali transformou a forma como organizamos nossas evidências e contamos a história do projeto.',
      author: 'Marina Costa',
      role: 'Produtora cultural · Coletivo Orla',
    }),
  ]);

  const numbers = container({ background: 'gold', padding: 24, gap: 16, maxWidth: 1120 }, [
    createBlock('heading', {
      eyebrow: 'IMPACTO',
      text: 'Indicadores do projeto',
      level: 'h2',
      align: 'left',
      tone: 'ivory',
    }),
    {
      ...createBlock('columns', { count: 3, gap: 16 }),
      children: [
        createBlock('stat', { prefix: '+', value: '120', suffix: '', label: 'Agentes culturais alcançados' }),
        createBlock('stat', { prefix: '', value: '18', suffix: ' cidades', label: 'Territórios de circulação' }),
        createBlock('stat', { prefix: '', value: '42', suffix: '%', label: 'Público em primeira experiência' }),
      ],
    },
  ]);

  return {
    schemaVersion: EDITOR_SCHEMA_VERSION,
    id: createEditorId('doc'),
    title: 'Circulação Cultural 2026',
    blocks: [hero, feature, numbers],
    updatedAt: new Date().toISOString(),
  };
}

export function createEmptyDocument(title = 'Nova página cultural'): EditorDocument {
  return {
    schemaVersion: EDITOR_SCHEMA_VERSION,
    id: createEditorId('doc'),
    title,
    blocks: [],
    updatedAt: new Date().toISOString(),
  };
}
