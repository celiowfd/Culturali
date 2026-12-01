# PUBLIC-00 — Diagnóstico e implementação do Website público

**Data:** 27/11/2026  
**Status:** Implementado em modo demonstrativo; aguardando gate humano para commit

## 1. Origem

O hotsite `culturali-hotsite-marca-v2.zip` foi extraído em diretório temporário fora do repositório e inspecionado. Seu `index.html` é idêntico ao `index_home.html` da raiz (SHA-256 `FAD891CB...CD44`). A implementação em React adaptou conteúdo e hierarquia; HTML, CSS e JS estáticos **não** foram importados como runtime.

Não foram localizados: `culturali-tema-wordpress-v1.zip`, `culturali-site-v2/`, Manual de Marca v2.0 em PDF, arquiteturas v4.0/v4.1 e master SVG oficial.

## 2. Rotas implementadas (ADR-0011)

| Rota | Conteúdo |
|---|---|
| `/` | Home institucional com hero, proposta, como funciona, projetos, territórios, agenda, agentes, oportunidades, Chiquitinho, blog, newsletter e PWA |
| `/sobre` | Apresentação institucional |
| `/como-funciona` | Jornada alvo em cinco etapas |
| `/agentes` | Perfis públicos fictícios com busca e filtros |
| `/projetos` | Projetos culturais ilustrativos |
| `/territorios` | Territórios culturais ilustrativos |
| `/guia` | Guia Cultural e regras de exposição pública |
| `/agenda` | Calendário mensal navegável com filtros |
| `/oportunidades` | Editais e chamadas fictícias |
| `/busca` | Busca unificada de eventos, agentes e oportunidades |
| `/blog` | Rascunhos editoriais demonstrativos |
| `/contato` | Orientações para canal oficial (ainda inexistente) |
| `/login` | Acesso demonstrativo local (formulário + sessão em `sessionStorage`); não é autenticação real |
| `/cadastro` | Onboarding guiado em três etapas com e-mail, consentimento e validação local |
| `/privacidade`, `/termos`, `/lgpd` | Minutas técnicas demonstrativas |

O dashboard operacional foi movido para `/app` e sub-rotas (`/app/jornada`, `/app/agenda`, `/app/radar`, `/app/inscricoes`, `/app/portfolio`). `PublicShell` e `AppShell` nunca são renderizados juntos.

## 3. Realidade operacional

- Dados vêm de `src/modules/public/data.ts`; são fictícios e locais.
- Imagens institucionais vêm de `public/assets/brand/`, derivadas do hotsite, com símbolo **provisório** (ADR-0010).
- Newsletter valida e-mail + consentimento, mas não envia nem armazena nada.
- Push é explicativo; nenhuma permissão do navegador é solicitada.
- Manifesto PWA existe, mas não há service worker nem instalação verificada.
- Sem SSR/prerender: `noindex,nofollow` e `robots.txt` restritivo até ADR de SEO (ADR-0005, ADR-0009).
- Sem Firebase, PostgreSQL, BFF, authz executável ou dados reais do Guia Cultural nesta frente.
- WordPress não foi instalado; avaliação registrada em `docs/engineering/wordpress/WP-00-avaliacao.md` (ADR-0012).

## 4. Gates pendentes

- **G-PUB-1:** aprovar o mapa completo `/` + `/app` (decisão registrada; validação final pendente).
- **G-PUB-2:** aprovar textos institucionais e substituir o símbolo provisório pelo master SVG.
- **G-PUB-3:** decidir renderização pública e SEO antes de remover `noindex`.
- **G-PUB-4:** aprovar contrato de dados públicos autorizados do Guia Cultural via BFF.
- **G-PUB-5:** aprovar serviço de newsletter (double opt-in), preferências e push.
- **G-PUB-6:** executar testes de navegador reais e acessibilidade antes de chamar o site de oficial.
- **G-WP-1:** fornecer `culturali-tema-wordpress-v1.zip` para inspeção e decidir Studio × WordPress.

## 5. Critérios de aceite verificáveis

- Rotas públicas não renderizam Sidebar, Topbar operacional, Tab Bar operacional nem Chiquitinho.
- Filtros e calendário são determinísticos e testados.
- Formulários de onboarding não fazem `fetch`; o acesso demonstrativo em `/login` grava apenas sessão local em `sessionStorage` (não é autenticação).
- Cards de conteúdo trazem rótulo de demonstração.
- `typecheck`, testes e build passam sem depender de backend.

**NO EVIDENCE = NO CLAIM.** Nenhuma integração, indexação, envio, cadastro real, publicação ou instalação de WordPress foi executada.
