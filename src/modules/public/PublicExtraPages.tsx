import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Clock3, MapPin, Sparkles } from 'lucide-react';
import { DemoNotice, Eyebrow, PublicSection } from './components';
import {
  PUBLIC_OPPORTUNITIES,
  PUBLIC_POSTS,
  PUBLIC_PROJECTS,
  PUBLIC_TERRITORIES,
} from './data';
import { media } from '@/lib/media';

type InstitutionalKind = 'sobre' | 'como-funciona' | 'guia' | 'privacidade' | 'termos' | 'lgpd';
type ListingKind = 'projetos' | 'territorios' | 'oportunidades';

interface InstitutionalConfig {
  eyebrow: string;
  title: string;
  description: string;
  blocks: { title: string; body: string; items?: string[] }[];
  cta?: { label: string; to: string };
  notice: string;
}

const institutional: Record<InstitutionalKind, InstitutionalConfig> = {
  sobre: {
    eyebrow: 'Sobre o Culturali',
    title: 'Tecnologia a serviço da cultura.',
    description:
      'O Culturali é um ecossistema para conectar pessoas, trajetórias, projetos, territórios, oportunidades e impacto — sem deslocar a cultura do centro da experiência.',
    blocks: [
      {
        title: 'O que nos move',
        body: 'A cultura já acontece em cada território. O Culturali organiza o que existe, facilita descobertas e cria caminhos para que trajetórias sejam reconhecidas.',
        items: ['Preservar memória e evidências', 'Ampliar acesso a oportunidades', 'Conectar agentes e territórios'],
      },
      {
        title: 'Duas superfícies, uma missão',
        body: 'O Website público apresenta o ecossistema. O Palco & Fomento é a aplicação operacional para agenda, editais, candidaturas e portfólio. Nesta demonstração, ambas usam dados fictícios.',
      },
    ],
    cta: { label: 'Conheça como funciona', to: '/como-funciona' },
    notice: 'Textos institucionais de protótipo. Nenhuma afirmação de produção, parceria ou resultado real.',
  },
  'como-funciona': {
    eyebrow: 'Como funciona',
    title: 'Da identidade ao impacto.',
    description:
      'A jornada prevê cinco movimentos: identidade cultural, trajetória, projetos, acervo e publicação autorizada.',
    blocks: [
      {
        title: '1 · Identidade',
        body: 'A pessoa descreve nome público, tipo de agente e território de atuação.',
      },
      {
        title: '2 · Trajetória',
        body: 'Biografia, manifestação cultural e evidências são organizadas em campos explícitos.',
      },
      {
        title: '3 · Projetos e acervo',
        body: 'Realizações, documentos e registros compõem um portfólio verificável.',
      },
      {
        title: '4 · Oportunidades',
        body: 'Editais e conexões são descobertos por área, território e prazo.',
      },
      {
        title: '5 · Publicação autorizada',
        body: 'Somente campos públicos consentidos são exibidos, após revisão humana e trilha de auditoria.',
      },
    ],
    cta: { label: 'Fazer cadastro demonstrativo', to: '/cadastro' },
    notice: 'A sequência acima é a arquitetura-alvo. Hoje não há persistência, BFF ou publicação real.',
  },
  guia: {
    eyebrow: 'Guia Cultural',
    title: 'A casa pública das trajetórias autorizadas.',
    description:
      'O Guia Cultural reunirá agentes e coletivos que optarem por tornar públicos determinados campos de seus perfis.',
    blocks: [
      {
        title: 'O que será visível',
        body: 'Nome público, atuação, território, manifestação e links autorizados. Dados sensíveis ficam fora da vitrine pública.',
        items: ['Consentimento por campo', 'Revisão humana antes da publicação', 'Possibilidade de retirada'],
      },
      {
        title: 'O que ainda não existe',
        body: 'Não há BFF, autorização executável, verificação de identidade ou ingestão de dados reais do Guia neste ciclo.',
      },
    ],
    cta: { label: 'Ver agentes demonstrativos', to: '/agentes' },
    notice: 'Perfis exibidos são fictícios e não representam pessoas ou coletivos reais.',
  },
  privacidade: {
    eyebrow: 'Governança',
    title: 'Privacidade',
    description:
      'Esta é uma minuta demonstrativa de comunicação de privacidade. Ela não substitui documento jurídico aprovado nem declara conformidade.',
    blocks: [
      {
        title: 'Dados nesta demonstração',
        body: 'Os formulários de onboarding não enviam dados. A sessão demonstrativa de login grava apenas nome, e-mail e um token local no sessionStorage deste navegador — nada é transmitido a servidor.',
      },
      {
        title: 'Publicação futura',
        body: 'Exigirá consentimento explícito, campos públicos definidos, revisão humana, trilha de auditoria e mecanismo de retirada.',
      },
    ],
    notice: 'Minuta técnica de protótipo. A política oficial depende de aprovação jurídica e de ADR específico.',
  },
  termos: {
    eyebrow: 'Governança',
    title: 'Termos de uso',
    description:
      'Minuta demonstrativa. Não cria direitos, obrigações ou autorizações entre o Culturali e qualquer pessoa.',
    blocks: [
      {
        title: 'Uso do protótipo',
        body: 'O conteúdo é ilustrativo, pode conter dados fictícios e não deve ser tratado como informação oficial verificada.',
      },
      {
        title: 'Contas e operações',
        body: 'O login é apenas demonstrativo e local. Cadastro persistente, autenticação real, inscrições e pagamentos não estão disponíveis nesta superfície.',
      },
    ],
    notice: 'Texto de referência para revisão futura. Não constitui documento legal vigente.',
  },
  lgpd: {
    eyebrow: 'Governança',
    title: 'LGPD',
    description:
      'Este protótipo não realiza tratamento de dados pessoais em servidor. A arquitetura futura precisa de bases legais, finalidade, consentimento e titularidade bem definidas.',
    blocks: [
      {
        title: 'Princípios previstos',
        body: 'Transparência, finalidade, necessidade, segurança, consentimento quando aplicável e direitos do titular.',
      },
      {
        title: 'Pontos em aberto',
        body: 'Política de retenção, controladoria, encarregado, incidentes e fluxo de titularidade ainda demandam decisão formal.',
      },
    ],
    cta: { label: 'Ler privacidade demonstrativa', to: '/privacidade' },
    notice: 'Nenhuma conformidade com a LGPD é declarada neste documento.',
  },
};

export function PublicInstitutionalPage({ kind }: { kind: InstitutionalKind }) {
  const page = institutional[kind];
  return (
    <>
      <section className="border-b border-ivory/10 bg-deep-navy/60">
        <div className="public-wrap space-y-md py-14">
          <Eyebrow>{page.eyebrow}</Eyebrow>
          <h1 className="public-title">{page.title}</h1>
          <p className="max-w-3xl text-body-md leading-relaxed text-ivory/75">{page.description}</p>
          <DemoNotice>{page.notice}</DemoNotice>
        </div>
      </section>
      <PublicSection>
        <div className="grid gap-md lg:grid-cols-2">
          {page.blocks.map((block) => (
            <article key={block.title} className="public-card space-y-sm p-xl">
              <h2 className="font-headline text-headline-md text-ivory">{block.title}</h2>
              <p className="text-label-sm leading-relaxed text-ivory/75">{block.body}</p>
              {block.items ? (
                <ul className="grid gap-xs pt-sm text-label-sm text-gold-light">
                  {block.items.map((item) => <li key={item}>✦ {item}</li>)}
                </ul>
              ) : null}
            </article>
          ))}
        </div>
        {page.cta ? (
          <div className="mt-xl">
            <Link to={page.cta.to} className="public-btn public-btn-gold">
              {page.cta.label} <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </PublicSection>
    </>
  );
}

export function PublicListingPage({ kind }: { kind: ListingKind }) {
  const config = {
    projetos: {
      eyebrow: 'Realizações',
      title: 'Projetos culturais',
      description: 'Iniciativas fictícias que ilustram como projetos, agentes e territórios se conectam.',
      cta: { label: 'Criar meu perfil', to: '/cadastro' },
    },
    territorios: {
      eyebrow: 'Territórios',
      title: 'Cultura por território',
      description: 'Territórios são contexto, não apenas localização. Veja exemplos ilustrativos de comunidades culturais.',
      cta: { label: 'Explorar agenda', to: '/agenda' },
    },
    oportunidades: {
      eyebrow: 'Editais e conexões',
      title: 'Oportunidades culturais',
      description: 'Chamadas e editais demonstrativos. Nenhum prazo ou valor abaixo é real ou verificado.',
      cta: { label: 'Criar meu perfil', to: '/cadastro' },
    },
  }[kind];

  return (
    <>
      <section className="border-b border-ivory/10 bg-deep-navy/60">
        <div className="public-wrap space-y-md py-14">
          <Eyebrow>{config.eyebrow}</Eyebrow>
          <h1 className="public-title">{config.title}</h1>
          <p className="max-w-2xl text-body-md text-ivory/75">{config.description}</p>
          <DemoNotice />
        </div>
      </section>
      <PublicSection>
        <div className="grid gap-md md:grid-cols-2 lg:grid-cols-3">
          {kind === 'projetos'
            ? PUBLIC_PROJECTS.map((project) => (
                <article key={project.id} className="public-card overflow-hidden">
                  <img src={project.image} alt="" className="h-36 w-full object-cover opacity-80" loading="lazy" />
                  <div className="space-y-sm p-lg">
                    <h2 className="font-headline text-headline-sm text-ivory">{project.title}</h2>
                    <p className="flex flex-wrap gap-x-md gap-y-xs text-[11px] text-muted">
                      <span className="inline-flex items-center gap-xs"><MapPin size={12} aria-hidden="true" /> {project.territory}</span>
                      <span className="inline-flex items-center gap-xs"><CalendarDays size={12} aria-hidden="true" /> {project.year}</span>
                    </p>
                    <p className="text-label-sm text-ivory/70">{project.summary}</p>
                    <p className="text-[11px] text-gold-light">{project.agent} · projeto fictício</p>
                  </div>
                </article>
              ))
            : null}

          {kind === 'territorios'
            ? PUBLIC_TERRITORIES.map((territory) => (
                <article key={territory.id} className="public-card overflow-hidden">
                  <img src={territory.image} alt="" className="h-36 w-full object-cover opacity-80" loading="lazy" />
                  <div className="space-y-sm p-lg">
                    <h2 className="font-headline text-headline-sm text-ivory">{territory.name} · {territory.state}</h2>
                    <p className="text-label-sm text-ivory/70">{territory.note}</p>
                    <p className="text-[11px] text-gold-light">
                      {territory.agents} agentes ilustrativos · território demonstrativo
                    </p>
                  </div>
                </article>
              ))
            : null}

          {kind === 'oportunidades'
            ? PUBLIC_OPPORTUNITIES.map((opportunity) => (
                <article key={opportunity.id} className="public-card space-y-sm p-lg">
                  <Sparkles size={18} className="text-gold-light" aria-hidden="true" />
                  <h2 className="font-headline text-headline-sm text-ivory">{opportunity.title}</h2>
                  <p className="text-label-sm text-muted">{opportunity.organization}</p>
                  <p className="text-label-sm text-ivory/70">{opportunity.summary}</p>
                  <p className="flex flex-wrap gap-x-md gap-y-xs text-[11px] text-ivory/80">
                    <span className="inline-flex items-center gap-xs"><Clock3 size={12} aria-hidden="true" /> Até {opportunity.deadline}</span>
                    <span>{opportunity.value}</span>
                  </p>
                  <p className="text-[11px] text-gold-light">Oportunidade fictícia</p>
                </article>
              ))
            : null}
        </div>
        <div className="mt-xl">
          <Link to={config.cta.to} className="public-btn public-btn-gold">
            {config.cta.label} <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </PublicSection>
    </>
  );
}

export function PublicBlogPage() {
  return (
    <>
      <section className="border-b border-ivory/10 bg-deep-navy/60">
        <div className="public-wrap space-y-md py-14">
          <Eyebrow>Conhecimento & saberes</Eyebrow>
          <h1 className="public-title">Blog Culturali</h1>
          <p className="max-w-2xl text-body-md text-ivory/75">
            Textos de demonstração sobre plataforma, oportunidades e territórios. Não são publicações reais.
          </p>
          <DemoNotice />
        </div>
      </section>
      <PublicSection>
        <div className="grid gap-md md:grid-cols-3">
          {PUBLIC_POSTS.map((post) => (
            <article key={post.id} className="public-card overflow-hidden">
              <img src={post.image} alt="" className="h-40 w-full object-cover opacity-80" loading="lazy" />
              <div className="space-y-sm p-lg">
                <p className="public-chip">{post.category} · rascunho</p>
                <h2 className="font-headline text-headline-sm text-ivory">{post.title}</h2>
                <p className="text-[11px] text-muted">{post.date}</p>
                <p className="text-label-sm text-ivory/70">{post.excerpt}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-lg text-label-sm text-muted">
          A edição editorial futura pode usar Culturali Studio (ADR-0005) ou WordPress/Gutenberg (ADR-0012), após decisão formal.
        </p>
      </PublicSection>
    </>
  );
}

export function PublicContactPage() {
  return (
    <>
      <section className="border-b border-ivory/10 bg-deep-navy/60">
        <div className="public-wrap space-y-md py-14">
          <Eyebrow>Contato</Eyebrow>
          <h1 className="public-title">Vamos conversar sobre cultura.</h1>
          <p className="max-w-2xl text-body-md text-ivory/75">
            Este protótipo não possui canal de atendimento, formulário de contato ou endereço oficial publicado.
          </p>
          <DemoNotice />
        </div>
      </section>
      <PublicSection>
        <div className="public-card mx-auto max-w-2xl space-y-md p-xl">
          <h2 className="font-headline text-headline-md text-ivory">Antes de publicar</h2>
          <p className="text-label-sm text-ivory/75">
            Será necessário definir canal oficial, responsável, horário de resposta, política de privacidade e termos aprovados.
            Nenhum e-mail deve ser exposto apenas porque aparece em um mockup.
          </p>
          <div className="flex flex-wrap gap-sm">
            <Link to="/sobre" className="public-btn public-btn-gold">Sobre o Culturali</Link>
            <Link to="/privacidade" className="public-btn">Privacidade demonstrativa</Link>
          </div>
        </div>
      </PublicSection>
    </>
  );
}

export function PublicHomeExtrasHint() {
  return (
    <div className="public-card p-xl" aria-label="Territórios">
      <img src={media.patrimonio} alt="" className="mb-md h-32 w-full rounded-btn object-cover opacity-80" loading="lazy" />
      <Eyebrow>Territórios culturais</Eyebrow>
      <p className="mt-sm text-label-sm text-ivory/75">
        Territórios conectam pessoas, projetos e memória. Explore os exemplos ilustrativos.
      </p>
      <Link to="/territorios" className="public-btn mt-md">Explorar territórios</Link>
    </div>
  );
}
