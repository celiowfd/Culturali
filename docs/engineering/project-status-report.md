# CULTURALI — RELATÓRIO COMPLETO DO PROJETO

**Data de referência:** 27/11/2026  
**Repositório:** `E:\GITHUB\Culturali`  
**Branch:** `main` · **HEAD auditado:** `2f730b7` (`feat: aplica protótipos Stitch e torna módulos operacionais`)  
**Idioma:** português brasileiro  
**Regra operacional:** **NO EVIDENCE = NO CLAIM**

> Este documento consolida o estado real do projeto a partir de código, documentação, comandos executados e decisões aprovadas. Nenhuma afirmação de produção, integração externa, publicação, indexação, autenticação ativa ou persistência é feita sem evidência.

> **Atualização 01/12/2026:** foi adicionado um acesso **demonstrativo** em `/login` (formulário, sessão em `sessionStorage`, token simbólico e redirecionamento para `/app`). Isso **não é autenticação real**: Firebase, BFF e PostgreSQL continuam inativos para login, e a autorização de servidor segue `BLOCKED` (ADR-0002/ADR-0007). Ver `docs/engineering/auth/demo-session.md`.

---

## 1. Sumário executivo

O Culturali possui hoje duas superfícies claramente separadas em um único repositório React:

1. **Website público demonstrativo**, na raiz (`/`), com 17 rotas, conteúdo fictício, assets locais, identidade institucional provisória e formulários que validam no navegador sem enviar ou persistir dados.
2. **Palco & Fomento**, aplicação operacional demonstrativa, sob `/app`, com dashboard, jornada, agenda, radar de editais, inscrições e portfólio, estado em memória via `WorkspaceProvider`.

A fundação foi consolidada: 13 ADRs, contratos TypeScript, schemas Zod, migrations versionadas, auditoria de segurança, protótipos Stitch, diagnósticos de IA/CMS/website e avaliação de WordPress. O build e os testes automatizados passam.

**Não existe backend em execução, BFF, Firebase ativo, PostgreSQL aplicado, login real, CMS publicando, modelo de IA conectado, service worker, newsletter real, push, SEO aprovado, CI/CD ou deploy.** WordPress não foi instalado porque o tema não foi localizado. Nenhum commit ou push foi feito após `2f730b7`.

**Status geral:** `IMPLEMENTED`, `TESTED`, `CONFIGURED`.  
**Não:** `ACTIVE` em produção nem `PRODUCTION_VERIFIED`.

---

## 2. Vocabulário de status

| Status | Significado |
|---|---|
| `SPECIFIED` | Declarado em documento, ADR, contrato ou prompt; não implica código. |
| `IMPLEMENTED` | Existe código no repositório. |
| `TESTED` | Passou em comando automatizado executado e registrado. |
| `CONFIGURED` | Configuração presente, sem garantia de serviço externo ativo. |
| `HEALTHY` | Verificação local positiva no momento da medição. |
| `ACTIVE` | Serviço em execução verificada no ambiente indicado. |
| `PRODUCTION_VERIFIED` | Verificado em produção, com evidência pública/operacional. |
| `BLOCKED` | Impedido por gate humano, artefato ausente ou infraestrutura indisponível. |
| `IGNORE_WITH_REASON` | Artefato inspecionado, mas deliberadamente não importado como runtime. |

---

## 3. Linha do tempo verificável

| Data | Marco | Evidência |
|---|---|---|
| 26/11/2026 | Fase 0: repositório vazio, diagnóstico inicial e registro de ferramentas | `docs/engineering/initial-assessment.md` |
| 26/11/2026 | PostgreSQL 16.16 e Docker aparentemente ativos no ambiente local | `initial-assessment.md:320-321` — evidência **daquela data**, não de 27/11 |
| 27/11/2026 | Auditoria de segurança reemitida; F-01/F-02/F-04/F-05 mitigados no working tree; F-03 aberto | `docs/security-audit/README.md` |
| 27/11/2026 | Human Gate 1 aprovado: monólito modular, Firebase adiado, PostgreSQL local, DS operacional | ADR-0001..0004 |
| 27/11/2026 | Frente CMS/Chiquitinho aprovada para implementação estrutural | ADR-0005..0008, AI-00, CMS-00 |
| 27/11/2026 | Superfície pública criada em `/publico` | ADR-0009 — depois superada no mapa de rotas |
| 27/11/2026 | Human Gate 1 da integração: mapa `/` + `/app`, símbolo provisório, avaliar WordPress | ADR-0010..0013 |
| 27/11/2026 | Website público consolidado na raiz; dashboard movido para `/app` | `src/app/App.tsx`, `PUBLIC-00-diagnostico.md` |
| 27/11/2026 | Validação final: typecheck, 38/38 testes, build e HTTP 200 em rotas/assets | Seção 14 deste relatório |

**HEAD permanece `2f730b7`.** Todo o trabalho posterior está no working tree, sem commit.

---

## 4. Stack real

| Camada | Tecnologia | Status |
|---|---|---|
| Frontend | React 18.3, TypeScript 5.9, Vite 5.4 | `IMPLEMENTED`, `TESTED` |
| Estilo | Tailwind CSS 3.4, CSS variables, gradientes, glassmorphism | `IMPLEMENTED` |
| Roteamento | React Router 6.30 | `IMPLEMENTED`, `TESTED` |
| Formulários | React Hook Form 7 + Zod 4 + `@hookform/resolvers` | `IMPLEMENTED`, `TESTED` |
| Ícones | Lucide React 1.81 | `IMPLEMENTED` |
| Testes | Vitest 2.1, jsdom, Testing Library | `IMPLEMENTED`, `TESTED` |
| Dados | Em memória (`WorkspaceProvider`) e arrays locais | `IMPLEMENTED`, demonstrativo |
| Backend/BFF | Inexistente | `BLOCKED` |
| Banco | PostgreSQL 16 previsto; migrations versionadas, não aplicadas | `BLOCKED` |
| Autenticação | Nenhuma-configurada; Firebase adiado | `BLOCKED` |
| Deploy/CI | Sem Dockerfile, pipeline ou hosting | `BLOCKED` |

---

## 5. Arquitetura e fronteiras

```
┌──────────────────────────────┐   ┌──────────────────────────────┐
│ Website público (/)          │   │ Palco & Fomento (/app)       │
│ PublicShell                  │   │ AppShell                     │
│ conteúdo demonstrativo       │   │ módulos operacionais         │
└──────────────┬───────────────┘   └──────────────┬───────────────┘
               │                                  │
               └────────── WorkspaceProvider ───────┘
                         estado em memória

Futuro (não implementado):
Google Login → Firebase Auth → BFF/authz → PostgreSQL → domínio
WordPress (se aprovado) → API autorizada → BFF Culturali → domínio
```

- `PublicShell` e `AppShell` nunca são renderizados juntos.
- O Website não acessa PostgreSQL; ADR-0013 define essa fronteira.
- Papéis em `contracts/authorization-contracts.ts` são tipos/declarativos: **não são autorização executável (F-03)**.
- Culturali Studio (ADR-0005) permanece a decisão vigente para CMS de domínio; WordPress, se adotado, seria CMS editorial do Website, com ADR específico.

---

## 6. Mapa de rotas

### 6.1 Website público — `'/'`

| Rota | Finalidade | Estado |
|---|---|---|
| `/` | Home: hero, proposta, como funciona, projetos, territórios, agenda, agentes, oportunidades, Chiquitinho, blog, newsletter/PWA | `IMPLEMENTED`, `TESTED` |
| `/sobre` | Apresentação institucional | `IMPLEMENTED` |
| `/como-funciona` | Jornada-alvo em cinco etapas | `IMPLEMENTED` |
| `/agentes` | Perfis públicos fictícios com busca e filtros | `IMPLEMENTED`, `TESTED` |
| `/projetos` | Projetos ilustrativos | `IMPLEMENTED` |
| `/territorios` | Territórios culturais ilustrativos | `IMPLEMENTED` |
| `/guia` | Guia Cultural e exposição autorizada de campos | `IMPLEMENTED` |
| `/agenda` | Calendário mensal, cidades e categorias | `IMPLEMENTED`, `TESTED` |
| `/oportunidades` | Editais e chamadas fictícias | `IMPLEMENTED` |
| `/busca` | Busca unificada de eventos, agentes e oportunidades | `IMPLEMENTED`, `TESTED` |
| `/blog` | Rascunhos editoriais demonstrativos | `IMPLEMENTED` |
| `/contato` | Orientações; canal oficial ainda inexistente | `IMPLEMENTED` |
| `/login` | Acesso demonstrativo local (formulário + `sessionStorage`); não é autenticação real | `IMPLEMENTED`, `TESTED` |
| `/cadastro` | Onboarding em três etapas com consentimento e validação local | `IMPLEMENTED`, `TESTED` |
| `/privacidade`, `/termos`, `/lgpd` | Minutas técnicas demonstrativas | `IMPLEMENTED` |
| `*` | Redireciona para `/` | `IMPLEMENTED` |

### 6.2 Palco & Fomento — `'/app'`

| Rota | Módulo | Estado |
|---|---|---|
| `/app` | Dashboard | `IMPLEMENTED` |
| `/app/jornada` | Jornada cultural | `IMPLEMENTED` |
| `/app/agenda` | Agenda & Shows | `IMPLEMENTED` |
| `/app/radar` | Radar de Editais | `IMPLEMENTED` |
| `/app/inscricoes` | Gestão de Inscrições | `IMPLEMENTED` |
| `/app/portfolio` | Gerador de Portfólio | `IMPLEMENTED` |
| `*` | Redireciona para `/app` | `IMPLEMENTED` |

Sidebar desktop, tab bar mobile, Topbar e ContextPanel pertencem ao app operacional. As rotas públicas não renderizam esses elementos.

---

## 7. Inventário de código

| Área | Arquivos principais | Estado |
|---|---|---|
| Entrada | `src/main.tsx`, `src/app/App.tsx`, `src/app/router.tsx` | `IMPLEMENTED` |
| Provider | `src/app/providers/WorkspaceProvider.tsx` | `IMPLEMENTED`, em memória |
| Layout operacional | `src/components/layout/{AppShell,Sidebar,MobileTabBar,Topbar,ContextPanel,HeroBanner}.tsx` | `IMPLEMENTED` |
| UI compartilhada | `src/components/ui/*` (GlassCard, Field, Toast, BottomSheet, StatusBadge, etc.) | `IMPLEMENTED` |
| Dashboard/Jornada | `src/modules/dashboard/*` | `IMPLEMENTED` |
| Agenda | `src/modules/agenda/*` | `IMPLEMENTED` |
| Radar | `src/modules/radar/*` | `IMPLEMENTED` |
| Inscrições | `src/modules/applications/*` | `IMPLEMENTED`, `TESTED` |
| Portfólio | `src/modules/portfolio/*` | `IMPLEMENTED`, `TESTED` |
| Website público | `src/modules/public/*` (11 arquivos de página/shell + dados, utils, schemas, testes) | `IMPLEMENTED`, `TESTED` |
| CMS | `src/modules/cms/{blocks,schemas}.ts`, `contracts/cms-contracts.ts` | `IMPLEMENTED` parcial |
| IA/Curadoria | `src/modules/ai/*`, `src/services/hermes/*`, `contracts/ai-contracts.ts` | `IMPLEMENTED` parcial |
| Contratos | `contracts/{agent,ai,authorization,cms,reality-boundary}.ts` | `SPECIFIED`, `IMPLEMENTED` como tipos |
| Assets | `public/assets/brand/*` (7 derivados locais) | `IMPLEMENTED`, provisórios |
| PWA/SEO | `public/manifest.webmanifest`, `public/robots.txt`, `index.html` | `CONFIGURED` |
| Migrations | `migrations/0001_cms_core.sql`, `0002_ai_curation.sql` | `SPECIFIED`, não aplicadas |

---

## 8. Identidade visual e design system

- **DS operacional (ADR-0004):** Navy/dourado, gradientes orgânicos, cards translúcidos, Dark Premium, Glassmorphism iOS, Sidebar desktop e Tab Bar mobile — preservado no `/app`.
- **Identidade institucional do Website (ADR-0010):**
  - Paleta institucional em variáveis CSS e classes públicas.
  - Montserrat Alternates, Montserrat, Cinzel e JetBrains Mono carregadas no `index.html` e mapeadas no Tailwind.
  - Escopo tipográfico isolado em `.public-wrap`, sem contaminar o DS operacional.
  - Símbolo patrimonial raster do hotsite usado em header, footer, favicon e manifesto, **rotulado como provisório**.
- O ícone circular “C” foi removido; não permanece como marca ativa.
- `Culturali_Manual_de_Marca_v2.0(1).pdf` e o master SVG oficial não foram localizados: conformidade integral é `BLOCKED`.

---

## 9. Website público — conteúdo e dados

- Fonte: `culturali-hotsite-marca-v2.zip`, extraído em `C:\Users\celio\AppData\Local\Temp\opencode\culturali-hotsite-marca-v2\`, fora do repositório.
- `index_home.html` da raiz é idêntico ao `index.html` do zip: SHA-256 `FAD891CB0FA6C4AB824497F70049ACABF1FC12211A446FADB5B51D4C4B33CD44`.
- HTML/CSS/JS estáticos foram **adaptados**, não importados como runtime. `script.js` está classificado como `IGNORE_WITH_REASON`.
- Dados de agentes, eventos, projetos, territórios, oportunidades e posts são fictícios, locais e identificados como demonstração.
- Newsletter valida e-mail + consentimento e mostra status local; **não envia, não armazena, não usa `fetch`**.
- Push é explicativo; nenhuma permissão do navegador é solicitada.
- Manifesto PWA existe; service worker e instalação verificada não existem.
- `noindex,nofollow` e `robots.txt` restritivo permanecem até ADR de SEO.

---

## 10. Onboarding público

`src/modules/public/schemas.ts` valida, em três etapas:

1. Nome público, tipo de agente, território e e-mail.
2. Biografia, manifestação cultural e URL de portfólio opcional.
3. Autorização de campos públicos, confirmação de revisão humana, consentimento de privacidade e declaração de que evidências são ilustrativas.

O onboarding ocorre no navegador: não há conta, envio ou persistência em servidor. O acesso demonstrativo em `/login` mantém uma sessão local em `sessionStorage` e um token simbólico `demo_*` sem valor de autenticação. Login Google/Firebase/BFF continua `BLOCKED` (ADR-0002/0007).

---

## 11. Palco & Fomento — módulos operacionais

Os cinco módulos foram preservados e agora vivem sob `/app`:

1. **Dashboard** — visão geral, métricas e contexto, com dicas ilustrativas em `AppShell`.
2. **Jornada cultural** — etapas do perfil cultural.
3. **Agenda & Shows** — eventos demonstrativos.
4. **Radar de Editais** — oportunidades ilustrativas e análise de aderência local (`analyzeFit`).
5. **Inscrições e Portfólio** — schemas, validações e UI demonstrativas.

O estado é mantido por `WorkspaceProvider`; não há repositório de persistência nem integração com banco. Nenhuma inscrição, candidatura ou portfólio é gravado fora da memória da sessão.

---

## 12. Culturali Studio (CMS)

- Decisão vigente: ADR-0005.
- Implementado: contratos (`cms-contracts.ts`), registry com 42 blocos, schemas Zod e testes dos schemas — `IMPLEMENTED`.
- Não implementado: editor visual/drag-and-drop, sanitização de HTML, upload/storage, revisões, aprovação, publicação, renderização pública por slug, SEO e PDF — `BLOCKED`.
- O blog público do Website usa posts locais, não o CMS.
- Matriz de permissões e modelo de dados estão propostos em `docs/engineering/cms-studio/CMS-00-diagnostico.md`, aguardando BFF/authz.

---

## 13. Chiquitinho, Hermes e curadoria

- Chiquitinho existe como UI no ContextPanel operacional e como bloco institucional na Home pública — `IMPLEMENTED` como interface.
- `createDemoAnalysis`, `formatDemoMessage` e schemas retornam `fit_score: null`, `confidence: insufficient_data`, `requires_human_review: true` e aviso explícito de demonstração — `IMPLEMENTED`, `TESTED`.
- Adaptador Hermes expõe `NOT_CONNECTED` — `CONFIGURED`, `TESTED`.
- Nenhum modelo, endpoint, chave, chamada de rede, tool registry executável, policy guard, Evidence Vault funcional ou decisão de curadoria real existe — `BLOCKED`.
- Nunca foi executado um modelo real; nenhuma resposta deve ser chamada de “IA operacional”.

---

## 14. Validação executada

Comandos executados em 27/11/2026, via `cmd /c npm ...`:

| Comando | Resultado |
|---|---|
| `npm run typecheck` | OK, sem erros |
| `npm test -- --reporter=dot` | **9 arquivos, 38 testes aprovados** |
| `npm run build` | OK; 2307 módulos; `dist/index.html` 1,90 kB; CSS 37,68 kB; JS 467,28 kB (gzip 138,87 kB) |
| Vite dev HTTP | **200** em `/`, `/sobre`, `/agenda`, `/app`, PNG de marca, manifesto e `robots.txt` |

Distribuição dos testes:

| Arquivo | Testes |
|---|---|
| `src/services/hermes/index.test.ts` | 2 |
| `src/modules/ai/demo.test.ts` | 3 |
| `src/modules/applications/utils.test.ts` | 2 |
| `src/modules/portfolio/schemas.test.ts` | 8 |
| `src/modules/public/utils.test.ts` | 6 |
| `src/modules/ai/schemas.test.ts` | 4 |
| `src/modules/public/schemas.test.ts` | 4 |
| `src/modules/cms/schemas.test.ts` | 7 |
| `src/modules/public/routes.test.tsx` | 2 |

**Não executados / bloqueados:** navegação em navegador real, Lighthouse, LCP/CLS de campo, auditoria completa de leitor de tela, testes de WordPress, PHP lint, testes de integração com PostgreSQL, E2E, testes de prompt injection.

---

## 15. Segurança

- Auditoria em `docs/security-audit/`: PDF de 8 páginas, gerado e verificado com sucesso.
- **F-01 parcial:** credencial de desenvolvimento redacionada em `.env.example`, ADR-0003, `initial-assessment.md` e gerador/PDF. Rotação da senha do container e secret scanning no CI continuam pendentes.
- **F-02:** `.env.example` esclarece que `VITE_*` é público; Firebase comentado; service account restrita ao BFF.
- **F-04:** CSP e headers de segurança no dev server; política de produção documentada no README.
- **F-05:** CDNs dos protótipos fixados com SRI e `noindex`; handlers inline substituídos por listeners.
- **F-03 aberto:** papéis e autorização são declarativos; a guarda de UX do acesso demonstrativo não é barreira de segurança. Bloqueia qualquer operação privilegiada real.
- O acesso demonstrativo em `/login` usa `sessionStorage` para sessão local; não há `fetch` nem token aceito pelo BFF.
- `npm audit` prévio apontou 8 vulnerabilidades transitivas; `npm audit fix --force` não foi aplicado.

---

## 16. Acessibilidade e performance

- Implementado: foco visível, `aria-label`, `aria-current`, `aria-expanded`, `role=tablist`, navegação por teclado nos componentes públicos e `alt=""` em imagens decorativas.
- Não verificado: contraste real, leitura por leitor de tela, ordem de foco em navegador real e testes com usuários.
- Build concluído sem erros; bundle JS cresceu de ~444 kB para 467,28 kB pelo conteúdo adicional. Imagens locais reduziram dependência de CDNs no Website.
- Métricas de campo (`LCP`, `CLS`, `INP`) não medidas — `BLOCKED`.

---

## 17. Decisões (ADR-0001..0013)

| ADR | Decisão | Status |
|---|---|---|
| 0001 | Monólito modular | Aprovado |
| 0002 | Firebase Auth + Google Sign-In | Aprovado; implementação adiada |
| 0003 | PostgreSQL local em container | Aprovado; aplicação bloqueada |
| 0004 | Design System Palco & Fomento | Aprovado; preservado em `/app` |
| 0005 | Culturali Studio como CMS nativo | Aceito para implementação; vigente |
| 0006 | Chiquitinho e Central de Curadoria | Aceito para implementação estrutural |
| 0007 | Autorização executável e BFF | Aceito; não implementado |
| 0008 | ORM, migrations e persistência estrutural | Aceito; migrations não aplicadas |
| 0009 | Superfície pública em `/publico` | Superado no mapa de rotas por 0011 |
| 0010 | Identidade visual institucional | Aceito com símbolo provisório |
| 0011 | Mapa `/` público + `/app` operacional | Aceito e implementado |
| 0012 | Avaliar WordPress como CMS público | Aceito para avaliação; instalação bloqueada |
| 0013 | Website/WordPress nunca acessa PostgreSQL diretamente | Aceito como princípio de arquitetura |

---

## 18. Documentação produzida

| Documento | Conteúdo |
|---|---|
| `docs/engineering/initial-assessment.md` | Diagnóstico da Fase 0 e registro histórico da realidade de 26/11 |
| `docs/security-audit/` | Auditoria de segurança, gerador, verificador e rasterizações |
| `docs/engineering/ai-curation/AI-00-diagnostico.md` | Chiquitinho, Hermes e curadoria |
| `docs/engineering/cms-studio/CMS-00-diagnostico.md` | Culturali Studio |
| `docs/engineering/public-portal/PUBLIC-00-diagnostico.md` | Website público |
| `docs/engineering/wordpress/WP-00-avaliacao.md` | Avaliação WordPress |
| `docs/engineering/website-integration-report.md` | Relatório da integração do Website (20 seções) |
| `docs/engineering/project-status-report.md` | Este relatório completo |
| `migrations/README.md` | Ordem e pré-condições das migrations |
| `README.md` | Visão geral, estado atual, rotas e headers de produção |
| `docs/decisions/` | 13 ADRs |

---

## 19. Estado do Git e working tree

- `git log -1`: `2f730b7 feat: aplica protótipos Stitch e torna módulos operacionais`.
- `git status --short` retornou 53 entradas antes deste documento: arquivos modificados, novos módulos, docs, migrations, assets e zips na raiz.
- **Nenhum commit, push, deploy, migração, instalação de WordPress ou alteração de autenticação/banco foi feito.**
- `origin/main` aparece como `[gone]`; não há remote funcional verificado nesta frente.
- Zips `stitch_palco_fomento_platform.zip`, `stitch_palco_fomento_platform (1).zip` e `culturali-hotsite-marca-v2.zip` devem ficar fora do commit até decisão explícita.
- Rollback: descartar alterações do working tree ou restaurar `2f730b7`; nenhum snapshot externo foi necessário porque não houve commit.

---

## 20. Gates humanos

### Já aprovados

- Human Gate 1 inicial: stack, monólito modular, Firebase adiado, PostgreSQL local, DS operacional.
- Sequência CMS/IA/CMS-01 aprovada para implementação estrutural.
- Human Gate 1 da integração: mapa completo, símbolo provisório e avaliação WordPress.

### Pendentes

| Gate | Decisão necessária |
|---|---|
| Commit de baseline | Aprovar inclusão de código, testes, docs e assets; excluir zips da raiz |
| G-PUB-2 | Master SVG oficial e aprovação final de textos institucionais |
| G-PUB-3 | Renderização pública (SSR/prerender) e política de SEO antes de remover `noindex` |
| G-PUB-4 | Contrato de dados públicos autorizados via BFF |
| G-PUB-5 | Serviço de newsletter (double opt-in), preferências e push |
| G-PUB-6 | Testes reais de navegador, contraste e leitor de tela |
| G-WP-1 | Fornecer `culturali-tema-wordpress-v1.zip` e decidir Studio × WordPress |
| G-IA-2 | Aprovar modelo/endpoint/credenciais do Hermes; até lá, `NOT_CONNECTED` |
| G-IA-3 | Aprovar BFF, RBAC/ABAC, isolamento e auditoria antes de ferramentas de escrita |
| G-CMS-2+ | Aprovar editor, sanitização, storage, revisões e publicação |
| Infra | Iniciar Docker e aprovar aplicação das migrations |

---

## 21. Fronteira de realidade

### Podemos afirmar com evidência

- Existe uma SPA React com Website público e app operacional separados por shell e rotas.
- Os formulários validam localmente e não transmitem dados.
- Os testes automatizados passaram: 38/38.
- O build de produção foi gerado sem erro.
- Os assets locais e o manifesto estão presentes.
- As decisões estão registradas em ADRs.
- O símbolo institucional é provisório.

### Não podemos afirmar

- Que o site está no ar, indexado ou verificado em produção.
- Que há usuários reais, cadastro persistente ou autenticação funcionando.
- Que PostgreSQL, Firebase, BFF ou WordPress estão ativos.
- Que o Chiquitinho usa IA real ou que Hermes está conectado.
- Que o Culturali Studio publica conteúdo.
- Que newsletter envia e-mails ou push funciona.
- Que a acessibilidade completa foi auditada.
- Que há conformidade LGPD aprovada ou documento jurídico vigente.

---

## 22. Bloqueios e riscos consolidados

| ID | Bloqueio/risco | Impacto |
|---|---|---|
| B-01 | F-03: autorização não executável | Alta — impede operações privilegiadas reais |
| B-02 | Docker daemon offline em 27/11; migrations não aplicadas | Alta — impede persistência verificável |
| B-03 | Firebase e BFF não configurados | Alta — impede login e autorização reais |
| B-04 | Tema WordPress ausente | Média — impede instalação/avaliação visual |
| B-05 | Manual de Marca e master SVG ausentes | Média — símbolo permanece provisório |
| B-06 | Sem SSR/prerender e política de SEO | Alta — `noindex` permanece |
| B-07 | Sem service worker, newsletter real ou push | Média — PWA é apenas manifesto |
| B-08 | Nenhum modelo/Hermes conectado | Alta — IA é heurística demonstrativa |
| B-09 | Sem navegador real, Lighthouse ou auditoria de leitor de tela | Média — qualidade percebida não verificada |
| B-10 | 8 vulnerabilidades transitivas em `npm audit` | Média — correção forçada não autorizada |
| B-11 | Working tree sujo com zips na raiz | Média — risco de commit acidental |
| B-12 | Documentos v4.0/v4.1, PRD e cloud ausentes | Alta — impossível comparar com fonte de verdade arquitetural |

---

## 23. Critérios de aceite verificáveis

- Rotas públicas não renderizam Sidebar, Topbar, Tab Bar operacional nem Chiquitinho operacional — **verificado por estrutura e teste de shell**.
- Links internos usam `/` e `/app`, sem `/publico*` — **verificado por teste e busca**.
- Filtros e calendário são determinísticos e testados — **verificado nos testes de utils**.
- Formulários de onboarding não fazem `fetch` e não gravam `localStorage`/`sessionStorage`; o login demonstrativo grava apenas sessão local — **verificado por inspeção, schemas e testes**.
- `typecheck`, testes e build passam sem backend — **verificado**.
- HTTP 200 nas rotas e assets locais em dev — **verificado**.

---

## 24. Recomendação final

Solicitar ao usuário, em um único gate humano:

1. **Autorizar commit de baseline** com código, testes, `docs/design/stitch/`, ADRs, docs de engenharia, assets e manifesto — sem os zips da raiz.
2. **Fornecer master SVG oficial** e aprovar textos institucionais para encerrar a provisoriedade da marca.
3. **Fornecer tema WordPress** ou confirmar que o Culturali Studio será o único CMS.
4. **Aprovar ADR de SEO/renderização** antes de qualquer remoção de `noindex`.
5. **Autorizar infraestrutura** para Firebase, BFF/authz e PostgreSQL, com credenciais fora do repositório e aplicação registrada das migrations.
6. **Autorizar testes reais de navegador/acessibilidade** e auditoria independente antes de declarar o Website como oficial.

Até essas aprovações, manter o projeto como **demonstrativo local, testado e não production-verified**.

**NO EVIDENCE = NO CLAIM.**
