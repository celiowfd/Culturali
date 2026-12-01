import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  ArrowRight,
  Bot,
  CalendarDays,
  ClipboardList,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { media } from '@/lib/media';
import { AgentCard, DemoNotice, Eyebrow, EventCard, PublicSection } from './components';
import { PUBLIC_AGENTS, PUBLIC_EVENTS, PUBLIC_POSTS } from './data';
import { PublicHomeExtrasHint } from './PublicExtraPages';
import { newsletterSchema } from './schemas';

const features = [
  { label: 'Agentes Culturais', detail: 'Artistas e coletivos', icon: UserRound, href: '#agentes' },
  { label: 'Projetos', detail: 'Da ideia ao impacto', icon: ClipboardList, href: '#projetos' },
  { label: 'Acervo', detail: 'Memória e evidências', icon: Archive, href: '#plataforma' },
  { label: 'Oportunidades', detail: 'Editais e conexões', icon: Sparkles, href: '#oportunidades' },
  { label: 'Agenda Cultural', detail: 'Eventos e territórios', icon: CalendarDays, href: '#agenda' },
];

const steps = [
  { number: '01', title: 'Crie sua conta', text: 'Comece o cadastro guiado do agente cultural.' },
  { number: '02', title: 'Conte sua história', text: 'Registre sua biografia, identidade e território.' },
  { number: '03', title: 'Organize projetos', text: 'Reúna experiências, metas e parcerias.' },
  { number: '04', title: 'Adicione seu acervo', text: 'Fotografias, vídeos, clipping e documentos.' },
  { number: '05', title: 'Compartilhe com autorização', text: 'Prepare uma publicação revisada por uma pessoa.' },
];

const wheelItems = ['Identidade', 'Trajetória', 'Projetos', 'Acervo', 'Oportunidades', 'Impacto'];

export function PublicHomePage() {
  return (
    <>
      <section id="inicio" className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `linear-gradient(90deg, rgba(5,19,33,.97) 0%, rgba(5,19,33,.78) 55%, rgba(5,19,33,.42) 100%), url(${media.hero})`,
          }}
          aria-hidden="true"
        />
        <div className="public-wrap relative py-20 sm:py-28">
          <Eyebrow>Cultura · Conexão · Impacto</Eyebrow>
          <h1 className="mt-md font-editorial text-4xl leading-[1.05] text-ivory sm:text-6xl">
            Onde a <em className="not-italic text-gold-light">cultura</em>
            <br />
            acontece.
          </h1>
          <p className="mt-lg max-w-2xl text-base text-ivory/85 sm:text-lg">
            O Culturali conecta pessoas, projetos, territórios, oportunidades e impacto em um só lugar.
          </p>
          <p className="mt-sm text-label-sm leading-relaxed text-ivory/65">
            Da ideia ao impacto. Tecnologia a serviço da cultura.
            <br />
            Inteligência a serviço das pessoas.
          </p>
          <div className="mt-xl flex flex-wrap gap-sm">
            <Link to="/cadastro" className="public-btn public-btn-gold">
              Criar meu perfil cultural <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <a href="#plataforma" className="public-btn">
              Conheça o Culturali ↓
            </a>
          </div>
          <div className="mt-xl flex flex-wrap gap-x-lg gap-y-xs text-[11px] text-gold-light">
            <span>✦ Gratuito para começar</span>
            <span>✧ Privacidade por design</span>
            <span>✦ Feito para quem faz cultura</span>
          </div>
          <p className="mt-xl font-editorial text-lg text-ivory/60">
            “Cultura é futuro quando é de todos.”
          </p>
        </div>
      </section>

      <div className="border-y border-ivory/10 bg-deep-navy/70">
        <div className="public-wrap grid grid-cols-2 gap-px py-md md:grid-cols-5">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <a key={feature.label} href={feature.href} className="flex items-center gap-sm rounded-btn p-sm tap hover:bg-ivory/5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-gold/25 bg-gold/10 text-gold-light">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-label-sm font-semibold text-ivory">{feature.label}</span>
                  <span className="block text-[10px] text-muted">{feature.detail}</span>
                </span>
              </a>
            );
          })}
        </div>
      </div>

      <PublicSection id="plataforma" tone="soft">
        <div className="grid items-center gap-xl lg:grid-cols-2">
          <div className="space-y-lg">
            <Eyebrow>Arquitetura do ecossistema</Eyebrow>
            <h2 className="public-title">
              Uma nova infraestrutura para a <em className="not-italic text-gold-light">cultura.</em>
            </h2>
            <p className="max-w-xl text-body-md leading-relaxed text-ivory/75">
              O Culturali organiza aquilo que já existe: pessoas, trajetórias, projetos, acervos,
              territórios, parcerias e experiências. A tecnologia conecta; a cultura permanece no centro.
            </p>
            <a href="#como-funciona" className="public-btn">
              Veja como funciona <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
          <div className="public-card grid min-h-[300px] place-items-center p-xl" aria-label="Rede cultural do Culturali">
            <div className="relative grid h-64 w-64 place-items-center rounded-full border border-gold/20 bg-midnight/40">
              <span className="grid h-16 w-16 place-items-center rounded-full gold-gradient font-editorial text-2xl text-midnight">
                C
              </span>
              {wheelItems.map((item, index) => (
                <span
                  key={item}
                  className={`absolute rounded-pill border border-gold/25 bg-deep-navy/90 px-sm py-xs text-[10px] font-semibold text-ivory/80 ${
                    index === 0 ? 'left-1/2 top-0 -translate-x-1/2' : ''
                  } ${index === 1 ? 'right-0 top-[20%]' : ''} ${index === 2 ? 'bottom-[20%] right-0' : ''} ${
                    index === 3 ? 'bottom-0 left-1/2 -translate-x-1/2' : ''
                  } ${index === 4 ? 'bottom-[20%] left-0' : ''} ${index === 5 ? 'left-0 top-[20%]' : ''}`}
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </PublicSection>

      <PublicSection id="como-funciona">
        <Eyebrow>Como funciona</Eyebrow>
        <h2 className="public-title mt-md">
          Em poucos passos, você cria sua presença cultural.
        </h2>
        <div className="mt-xl grid gap-md sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step) => (
            <article key={step.number} className="public-card space-y-sm p-lg">
              <span className="font-mono text-xs text-gold-light">{step.number}</span>
              <h3 className="font-headline text-headline-sm text-ivory">{step.title}</h3>
              <p className="text-label-sm text-muted">{step.text}</p>
            </article>
          ))}
        </div>
      </PublicSection>

      <PublicSection id="projetos" tone="soft">
        <div className="grid items-center gap-xl lg:grid-cols-2">
          <div className="space-y-lg">
            <Eyebrow>Seu espaço de trabalho cultural</Eyebrow>
            <h2 className="public-title">
              Da ideia ao palco.
              <br />
              <em className="not-italic text-gold-light">Do projeto ao impacto.</em>
            </h2>
            <p className="max-w-xl text-body-md leading-relaxed text-ivory/75">
              Conheça o Palco & Fomento: a aplicação de agenda, editais, candidaturas e portfólio do
              ecossistema Culturali.
            </p>
            <ul className="grid gap-xs text-label-sm text-ivory/80">
              <li>✓ Planeje sua agenda, eventos e shows</li>
              <li>✓ Descubra oportunidades de financiamento</li>
              <li>✓ Organize inscrições, documentos e prazos</li>
              <li>✓ Construa um portfólio com suas realizações</li>
            </ul>
            <Link to="/" className="public-btn public-btn-gold">
              Abrir Palco & Fomento (demo) <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <figure className="public-card overflow-hidden">
            <img src={media.hero} alt="Mockup conceitual do painel Palco & Fomento" className="h-full min-h-[280px] w-full object-cover opacity-85" loading="lazy" />
            <figcaption className="border-t border-ivory/10 px-lg py-sm text-[10px] text-muted">
              Mockup conceitual aprovado. Não representa integrações em produção.
            </figcaption>
          </figure>
        </div>
      </PublicSection>

      <PublicSection id="agenda">
        <div className="flex flex-col gap-lg sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-sm">
            <Eyebrow>Cultura em movimento</Eyebrow>
            <h2 className="public-title">Acontece na <em className="not-italic text-gold-light">agenda.</em></h2>
            <p className="text-body-md text-ivory/70">
              Encontros, apresentações e oficinas. Eventos ilustrativos nesta demonstração.
            </p>
          </div>
          <Link to="/agenda" className="public-btn self-start">
            Ver agenda completa <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-xl grid gap-md md:grid-cols-3">
          {PUBLIC_EVENTS.slice(0, 3).map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </PublicSection>

      <PublicSection id="agentes" tone="soft">
        <Eyebrow>Pessoas · Territórios · Identidade</Eyebrow>
        <h2 className="public-title mt-md">Quem faz a <em className="not-italic text-gold-light">cultura.</em></h2>
        <p className="mt-md max-w-2xl text-body-md text-ivory/75">
          O Guia Cultural será a casa pública de agentes e coletivos que autorizarem a publicação de
          suas trajetórias. Exemplos fictícios abaixo.
        </p>
        <div className="mt-xl grid gap-md md:grid-cols-3">
          {PUBLIC_AGENTS.slice(0, 3).map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      </PublicSection>

      <PublicSection id="oportunidades">
        <div className="public-card overflow-hidden p-xl sm:p-2xl">
          <Eyebrow>Pessoas e oportunidades</Eyebrow>
          <h2 className="public-title mt-md">
            Sua trajetória merece <em className="not-italic text-gold-light">um lugar.</em>
          </h2>
          <p className="mt-md max-w-2xl text-body-md text-ivory/75">
            Mais do que um portfólio: uma rede para conectar projetos, descobrir oportunidades e
            preservar a memória cultural.
          </p>
          <Link to="/busca" className="public-btn public-btn-gold mt-lg">
            Explorar oportunidades <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </PublicSection>

      <PublicSection id="territorios" tone="soft">
        <div className="grid items-center gap-xl lg:grid-cols-2">
          <div className="space-y-lg">
            <Eyebrow>Territórios culturais</Eyebrow>
            <h2 className="public-title">Cada território é uma <em className="not-italic text-gold-light">história viva.</em></h2>
            <p className="max-w-xl text-body-md leading-relaxed text-ivory/75">
              O Culturali conecta agentes, projetos e memória a partir do lugar onde a cultura acontece.
              Veja exemplos ilustrativos de territórios e suas comunidades.
            </p>
            <Link to="/territorios" className="public-btn">
              Explorar territórios <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <PublicHomeExtrasHint />
        </div>
      </PublicSection>

      <PublicSection id="chiquitinho">
        <div className="public-card grid items-center gap-xl p-xl lg:grid-cols-2">
          <div className="space-y-lg">
            <Eyebrow>Inteligência a serviço das pessoas</Eyebrow>
            <h2 className="public-title">Conheça o <em className="not-italic text-gold-light">Chiquitinho.</em></h2>
            <p className="max-w-xl text-body-md leading-relaxed text-ivory/75">
              O assistente cultural do ecossistema funciona hoje como interface demonstrativa, com
              respostas determinísticas e fontes indicadas. Nenhum modelo de IA está conectado.
            </p>
            <Link to="/sobre" className="public-btn public-btn-gold">
              Entender a plataforma <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="rounded-card border border-ivory/10 bg-midnight/60 p-xl">
            <p className="flex items-center gap-sm text-label-md text-gold-light">
              <Bot size={18} aria-hidden="true" /> Chiquitinho · demonstração
            </p>
            <p className="mt-md text-label-sm text-ivory/75">
              “Posso ajudar a explicar editais, organizar uma trajetória e indicar caminhos no
              Guia Cultural. Minhas respostas vêm de regras locais, não de um modelo conectado.”
            </p>
            <p className="mt-md text-[10px] text-muted">
              Atendimento demonstrativo · respostas locais, sem chamada de rede.
            </p>
          </div>
        </div>
      </PublicSection>

      <PublicSection id="blog" tone="soft">
        <div className="flex flex-col gap-lg sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-sm">
            <Eyebrow>Conhecimento & saberes</Eyebrow>
            <h2 className="public-title">Ideias que circulam.</h2>
          </div>
          <Link to="/blog" className="public-btn self-start">Ver blog <ArrowRight size={15} aria-hidden="true" /></Link>
        </div>
        <div className="mt-xl grid gap-md md:grid-cols-3">
          {PUBLIC_POSTS.slice(0, 3).map((post) => (
            <article key={post.id} className="public-card space-y-sm p-lg">
              <p className="public-chip">{post.category} · rascunho</p>
              <h3 className="font-headline text-headline-sm text-ivory">{post.title}</h3>
              <p className="text-[11px] text-muted">{post.date}</p>
              <p className="text-label-sm text-ivory/70">{post.excerpt}</p>
            </article>
          ))}
        </div>
      </PublicSection>

      <section className="border-y border-gold/20 bg-gold/5">
        <div className="public-wrap flex flex-col gap-lg py-14 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-sm">
            <Eyebrow>Faça parte desta rede de impacto</Eyebrow>
            <h2 className="public-title text-3xl sm:text-4xl">
              O futuro da cultura
              <br />
              é feito por pessoas.
            </h2>
            <p className="text-body-md text-ivory/70">Comece sua jornada com o onboarding guiado.</p>
          </div>
          <Link to="/cadastro" className="public-btn public-btn-gold self-start">
            Criar meu perfil <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <PublicSection id="newsletter" tone="soft">
        <div className="grid gap-lg lg:grid-cols-2">
          <NewsletterPanel />
          <PushPanel />
        </div>
        <div className="mt-lg max-w-3xl">
          <DemoNotice>
            Newsletter e push são apenas interfaces. Não há envio, armazenamento, permissão de
            notificação ou serviço de push conectado.
          </DemoNotice>
        </div>
      </PublicSection>
    </>
  );
}

function NewsletterPanel() {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = newsletterSchema.safeParse({ email, consent });
    if (!result.success) {
      setStatus(result.error.issues[0]?.message ?? 'Revise os campos.');
      return;
    }
    setStatus('Demonstração concluída: nenhum e-mail foi enviado ou armazenado.');
    setEmail('');
    setConsent(false);
  }

  return (
    <div className="public-card space-y-md p-xl">
      <Eyebrow>Conhecimento & saberes</Eyebrow>
      <h3 className="font-headline text-headline-md text-ivory">Newsletter Culturali</h3>
      <p className="text-label-sm text-muted">
        Receba conteúdo, notícias e oportunidades culturais. Demonstração sem envio ou armazenamento.
      </p>
      <form onSubmit={handleSubmit} className="space-y-sm">
        <label className="block space-y-xs">
          <span className="text-[11px] font-semibold text-muted">Seu melhor e-mail</span>
          <input
            className="public-input"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="email"
            aria-label="Seu e-mail"
            placeholder="voce@exemplo.com"
          />
        </label>
        <label className="flex items-start gap-sm text-[11px] text-ivory/75">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            className="mt-0.5 accent-gold"
            required
          />
          Autorizo o recebimento de comunicações. Posso cancelar a qualquer momento.
        </label>
        <button type="submit" className="public-btn public-btn-gold">
          Quero receber
        </button>
        <p role="status" aria-live="polite" className="text-[11px] text-gold-light">
          {status}
        </p>
      </form>
    </div>
  );
}

function PushPanel() {
  const [open, setOpen] = useState(false);

  return (
    <div className="public-card space-y-md p-xl">
      <Eyebrow>Alertas culturais</Eyebrow>
      <h3 className="font-headline text-headline-md text-ivory">Notificações PWA</h3>
      <p className="text-label-sm text-muted">
        Receba alertas sobre eventos e editais da sua área. A ativação real exige inscrição
        voluntária, preferências registradas, armazenamento seguro da assinatura e um serviço de
        envio.
      </p>
      <button type="button" className="public-btn" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        Conhecer notificações <ArrowRight size={15} aria-hidden="true" />
      </button>
      {open ? (
        <div role="status" className="rounded-btn border border-ivory/10 bg-midnight/50 p-md text-label-sm text-ivory/75">
          <p className="font-semibold text-gold-light">Fluxo previsto (ainda não implementado):</p>
          <ol className="mt-xs list-decimal space-y-xs pl-lg">
            <li>Pessoa solicita alertas e escolhe temas e territórios.</li>
            <li>BFF valida identidade, consentimento e preferências.</li>
            <li>Serviço de push registra a assinatura de forma segura.</li>
            <li>Cada envio registra política, horário e possibilidade de cancelamento.</li>
          </ol>
          <p className="mt-sm text-[10px] text-gold-light">
            Nenhuma permissão do navegador foi solicitada nesta demonstração.
          </p>
        </div>
      ) : null}
    </div>
  );
}
