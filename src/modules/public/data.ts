// Dados demonstrativos da superfície pública. Nada aqui vem de API, Firebase ou PostgreSQL.
import { media } from '@/lib/media';

export const PUBLIC_CITIES = ['Todas', 'Oliveira/MG', 'Belo Horizonte/MG', 'São Paulo/SP'] as const;
export const PUBLIC_CATEGORIES = [
  'Todas',
  'Música',
  'Oficina',
  'Teatro',
  'Cultura tradicional',
  'Artes cênicas',
] as const;

export type PublicCity = (typeof PUBLIC_CITIES)[number];
export type PublicCategory = (typeof PUBLIC_CATEGORIES)[number];
export type PublicEntityCategory = Exclude<PublicCategory, 'Todas'>;

export interface PublicEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  city: PublicCity;
  venue: string;
  category: PublicEntityCategory;
  summary: string;
  image: string;
}

export interface PublicAgent {
  id: string;
  name: string;
  occupation: string;
  area: PublicEntityCategory;
  city: PublicCity;
  territory: string;
  bio: string;
}

export interface PublicOpportunity {
  id: string;
  title: string;
  organization: string;
  area: PublicEntityCategory;
  city: PublicCity;
  deadline: string;
  value: string;
  summary: string;
}

export const PUBLIC_EVENTS: PublicEvent[] = [
  {
    id: 'evt-sons-de-minas',
    title: 'Sons de Minas — Encontro Musical',
    date: '2026-11-28',
    time: '19:00',
    city: 'Oliveira/MG',
    venue: 'Praça da Matriz',
    category: 'Música',
    summary: 'Encontro aberto com música popular, rodas de conversa e apresentações de artistas locais.',
    image: media.show,
  },
  {
    id: 'evt-memoria-viva',
    title: 'Roda de Conversa: Memória Viva',
    date: '2026-11-30',
    time: '10:00',
    city: 'Oliveira/MG',
    venue: 'Casa da Cultura',
    category: 'Cultura tradicional',
    summary: 'Encontro para registrar saberes, histórias e manifestações tradicionais do território.',
    image: media.workshop,
  },
  {
    id: 'evt-percussao',
    title: 'Oficina de Percussão e Memória',
    date: '2026-12-03',
    time: '14:00',
    city: 'Oliveira/MG',
    venue: 'Casa da Cultura',
    category: 'Oficina',
    summary: 'Oficina formativa sobre ritmos, instrumentos e transmissão de saberes entre gerações.',
    image: media.workshop,
  },
  {
    id: 'evt-teatro-popular',
    title: 'Mostra de Teatro Popular',
    date: '2026-12-09',
    time: '20:00',
    city: 'Belo Horizonte/MG',
    venue: 'Centro Cultural',
    category: 'Teatro',
    summary: 'Mostra de grupos independentes com sessões seguidas de debate com o público.',
    image: media.samba,
  },
  {
    id: 'evt-sarau',
    title: 'Sarau de Poesia e Música',
    date: '2026-12-14',
    time: '18:30',
    city: 'Belo Horizonte/MG',
    venue: 'Livraria Comunitária',
    category: 'Música',
    summary: 'Sarau aberto com poesia, música autoral e chamada pública para novas participações.',
    image: media.artist,
  },
  {
    id: 'evt-saberes',
    title: 'Encontro de Saberes Tradicionais',
    date: '2027-01-20',
    time: '15:00',
    city: 'São Paulo/SP',
    venue: 'Centro de Referência Cultural',
    category: 'Cultura tradicional',
    summary: 'Encontro nacional para articulação de redes, acervos e práticas culturais tradicionais.',
    image: media.hero,
  },
];

export const PUBLIC_AGENTS: PublicAgent[] = [
  {
    id: 'ag-joao',
    name: 'João Silva',
    occupation: 'Músico e pesquisador',
    area: 'Música',
    city: 'Oliveira/MG',
    territory: 'Oliveira e região central de Minas',
    bio: 'Trabalha com música popular e pesquisa de repertórios locais em parceria com escolas e coletivos.',
  },
  {
    id: 'ag-raizes',
    name: 'Coletivo Raízes',
    occupation: 'Coletivo cultural',
    area: 'Cultura tradicional',
    city: 'Oliveira/MG',
    territory: 'Serra da Mantiqueira',
    bio: 'Rede de moradores, artesãos e educadores dedicada à memória e às manifestações tradicionais.',
  },
  {
    id: 'ag-marina',
    name: 'Marina Costa',
    occupation: 'Atriz e dramaturga',
    area: 'Artes cênicas',
    city: 'Belo Horizonte/MG',
    territory: 'Belo Horizonte',
    bio: 'Cria espetáculos de teatro popular com foco em temas urbanos e formação de públicos.',
  },
  {
    id: 'ag-nucleo-verde',
    name: 'Núcleo Verde',
    occupation: 'Educação cultural',
    area: 'Oficina',
    city: 'São Paulo/SP',
    territory: 'Zona leste de São Paulo',
    bio: 'Oficinas de formação cultural e produção de materiais educativos para comunidades urbanas.',
  },
  {
    id: 'ag-banda-horizonte',
    name: 'Banda Horizonte',
    occupation: 'Grupo musical independente',
    area: 'Música',
    city: 'Belo Horizonte/MG',
    territory: 'Minas Gerais',
    bio: 'Repertório autoral brasiliense com circulação em praças, festivais e espaços comunitários.',
  },
  {
    id: 'ag-dona-cida',
    name: 'Dona Cida',
    occupation: 'Mestra da cultura popular',
    area: 'Cultura tradicional',
    city: 'Oliveira/MG',
    territory: 'Oliveira/MG',
    bio: 'Referência em saberes tradicionais, com atuação em rodas, oficinas e preservação de memória.',
  },
];

export const PUBLIC_OPPORTUNITIES: PublicOpportunity[] = [
  {
    id: 'opp-circulacao',
    title: 'Edital de Circulação Musical 2026',
    organization: 'Instituto Cultural Exemplo (fictício)',
    area: 'Música',
    city: 'Todas',
    deadline: '12/12/2026',
    value: 'Até R$ 40 mil',
    summary: 'Apoio para circulação de espetáculos musicais em territórios do interior mineiro.',
  },
  {
    id: 'opp-oficinas',
    title: 'Chamada Oficinas de Memória',
    organization: 'Fundação Cultural Demonstrativa (fictícia)',
    area: 'Oficina',
    city: 'Oliveira/MG',
    deadline: '18/12/2026',
    value: 'Até R$ 15 mil',
    summary: 'Seleção de propostas educativas para registro e transmissão de saberes locais.',
  },
  {
    id: 'opp-trajetorias',
    title: 'Prêmio Trajetórias Culturais',
    organization: 'Rede Cultural Exemplo (fictícia)',
    area: 'Artes cênicas',
    city: 'Todas',
    deadline: '20/01/2027',
    value: 'Até R$ 25 mil',
    summary: 'Reconhecimento a trajetórias de artistas e coletivos com impacto comunitário.',
  },
  {
    id: 'opp-residencia',
    title: 'Residência Artística Horizonte',
    organization: 'Centro Cultural Demonstrativo (fictício)',
    area: 'Cultura tradicional',
    city: 'São Paulo/SP',
    deadline: '05/02/2027',
    value: 'Bolsa + produção',
    summary: 'Residência para pesquisa e criação com mestres e mestras da cultura popular.',
  },
];

export interface PublicTerritory {
  id: string;
  name: string;
  state: string;
  agents: number;
  note: string;
  image: string;
}

export const PUBLIC_TERRITORIES: PublicTerritory[] = [
  {
    id: 'terr-oliveira',
    name: 'Oliveira',
    state: 'Minas Gerais',
    agents: 12,
    note: 'Música popular, cultura tradicional e educação cultural.',
    image: media.culturaPessoas,
  },
  {
    id: 'terr-bh',
    name: 'Belo Horizonte',
    state: 'Minas Gerais',
    agents: 28,
    note: 'Artes cênicas, saraus e circuitos independentes.',
    image: media.samba,
  },
  {
    id: 'terr-sp',
    name: 'São Paulo',
    state: 'São Paulo',
    agents: 34,
    note: 'Residências, formação e redes de memória urbana.',
    image: media.workshop,
  },
];

export interface PublicProject {
  id: string;
  title: string;
  agent: string;
  territory: string;
  year: string;
  summary: string;
  image: string;
}

export const PUBLIC_PROJECTS: PublicProject[] = [
  {
    id: 'proj-repertorio',
    title: 'Repertórios de Oliveira',
    agent: 'João Silva',
    territory: 'Oliveira/MG',
    year: '2026',
    summary: 'Pesquisa e registro de repertórios musicais locais com escolas e coletivos.',
    image: media.workshop,
  },
  {
    id: 'proj-raizes',
    title: 'Memória das Raízes',
    agent: 'Coletivo Raízes',
    territory: 'Serra da Mantiqueira',
    year: '2025',
    summary: 'Acervo compartilhado de saberes, oficinas e narrativas de moradores.',
    image: media.culturaPessoas,
  },
  {
    id: 'proj-cenario',
    title: 'Cena Popular Urbana',
    agent: 'Marina Costa',
    territory: 'Belo Horizonte/MG',
    year: '2026',
    summary: 'Mostra de teatro popular e formação de públicos em espaços comunitários.',
    image: media.show,
  },
];

export interface PublicPost {
  id: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  image: string;
}

export const PUBLIC_POSTS: PublicPost[] = [
  {
    id: 'post-guia',
    title: 'Guia Cultural: como será a presença pública dos agentes',
    date: '12/11/2026',
    category: 'Plataforma',
    excerpt: 'Entendemos os campos públicos, o consentimento e a revisão humana previstos para o Guia Cultural.',
    image: media.previewEcosystem,
  },
  {
    id: 'editais',
    title: 'Cinco cuidados antes de inscrever um projeto em um edital',
    date: '28/10/2026',
    category: 'Oportunidades',
    excerpt: 'Um roteiro simples para organizar documentos, orçamento e narrativa da proposta.',
    image: media.previewPalco,
  },
  {
    id: 'territorio',
    title: 'Territórios culturais: por que o mapeamento importa',
    date: '09/10/2026',
    category: 'Territórios',
    excerpt: 'Como a noção de território ajuda a conectar pessoas, projetos e políticas culturais.',
    image: media.patrimonio,
  },
];
