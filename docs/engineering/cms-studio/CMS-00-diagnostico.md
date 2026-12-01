# CMS-00 — Diagnóstico técnico e proposta do Culturali Studio

**Data:** 27/11/2026  
**Repositório:** `E:\GITHUB\Culturali`, branch `main`, HEAD auditado `2f730b7`  
**Estado:** diagnóstico e proposta. **Nenhum contrato, autenticação, banco ou código de editor foi modificado.**

> Regra operacional: **NO EVIDENCE = NO CLAIM**. Tudo abaixo é inferido de arquivos versionados, comando executado ou protótipo inspecionado. O que não existe está marcado explicitamente.

---

## 1. Escopo e método

Inspeção estática de `src/`, `contracts/`, `docs/`, configuração de build, histórico Git ebundle `dist/`; verificação do dev server em `http://localhost:5173/`; consulta ao Docker **sem alteração**.

Limitação verificada em 27/11: `docker ps` falha com `failed to connect to the docker API at npipe:////./pipe/dockerDesktopLinuxEngine`. Não há processo Docker Desktop ativo nem escuta na porta 5432. O estado `PostgreSQL 16.16 ACTIVE` em `docs/engineering/initial-assessment.md:320` é evidência de **26/11**, não do dia da auditoria.

---

## 2. Stack real

| Item | Evidência |
|---|---|
| React 18.3.1, React Router 6.30.6, RHF 7.92.0, Zod 4.6.7, Lucide 1.81.0 | `package.json:16-25` |
| Vite 5.4.21, TypeScript 5.9.3, Vitest 2.1.9, Tailwind 3.4.19 | `package.json:26-37` |
| Build com checagem de tipos | `package.json:9` — `tsc --noEmit && vite build` |
| Aliases `@` e `@contracts` | `vite.config.ts:7-12`, `tsconfig.json:16-19` |
| Override Rollup WASM | `package.json:39-42` — `@rollup/wasm-node@4.68.8` |
| Tokens, dark mode, glass, mesh, motion | `tailwind.config.js:4-90`, `src/styles/index.css:5-153` |

**Ausências confirmadas:**

- `eslint` não está instalado e não há config; o script `lint` (`package.json:11`) hoje falharia.
- `@tanstack/react-query` está instalado (`package.json:22`) mas não é usado em `src/`.
- **Não existe** drag-and-drop (`@dnd-kit`, `react-dnd`), editor rico (`tiptap`, `lexical`, `slate`), markdown ou sanitização (`dompurify`, `sanitize-html`).
- **Não existe** backend/framework server, BFF, `fetch`/`axios` em `src/`.
- **Não existe** configuração separada de Vitest.

---

## 3. Rotas, navegação e gates

Rotas em `src/app/App.tsx:17-23`: `/jornada`, `/`, `/agenda`, `/radar`, `/inscricoes`, `/portfolio`, com fallback para `/jornada`. Todas passam por `<AppShell />` (`src/app/App.tsx:16`), que compõe Sidebar, Topbar, Outlet, MobileTabBar, ContextPanel e Toast (`src/components/layout/AppShell.tsx:14-33`).

- `src/app/router.tsx:1-2` é placeholder (`export const router = null;`).
- **Não existem** rotas `/admin`, `/cms`, `/studio`, `/login`, `/:slug` ou de edição/publicação.
- A sidebar secundária (`Sidebar.tsx:23-28`) tem itens sem `to`/`onClick` (`:85-94`).
- `ContextPanel` só aparece em `/` e `/inscricoes` (`AppShell.tsx:9-12,29`).
- **Não existe** `ProtectedRoute`, guarda de papel, middleware ou verificação de sessão. Qualquer visitante executa todas as mutações da SPA. Registrado como F-03 em `docs/security-audit/gerar_relatorio.py:146-195`.

---

## 4. Sistema atual de conteúdo

Tudo vive em memória em `src/app/providers/WorkspaceProvider.tsx`:

- tipos e constantes `:4-58`;
- seeds de eventos `:91-128`, editais `:130-161`, candidaturas `:163-169`, realizações `:171-175`;
- estado `useState` `:181-188`;
- mutações `:193-304`;
- `opportunities` é constante (`:309`).

**Não existe** `localStorage`, `sessionStorage`, IndexedDB, `fetch`, arquivo ou gravação em `src/`. A própria UI avisa em `src/modules/dashboard/DashboardPage.tsx:63-65`: “nada é persistido”.

| Conteúdo | Origem real |
|---|---|
| Textos institucionais | JSX hardcoded (`DashboardPage.tsx:92-95,100-101`; `JornadaPage.tsx:17-21`; `AgendaPage.tsx:48-62`) |
| Imagens/banner | `src/lib/media.ts:3-18` — 7 URLs externas; `HeroBanner.tsx:8-32` |
| Templates de portfólio | `PORTFOLIO_TEMPLATES` (`WorkspaceProvider.tsx:57`) + classes em `PortfolioPage.tsx:15-19`; **não são layouts editáveis** |
| “Publicar Página Web” / PDF | apenas toast (`PortfolioPage.tsx:67-73,147-153`) |
| Aderência | heurística local (`src/modules/applications/utils.ts:8-62`) |
| Editais | exemplos ilustrativos (`RadarPage.tsx:125,161,174`) |

**Não existem** contratos de `Page`, `Block`, `Content`, `MediaAsset`, `Revision`, `Publication`, `SEO` ou `Theme`. `src/contracts/index.ts:1-2` é placeholder vazio.

---

## 5. Autenticação, autorização e PostgreSQL

- `docs/decisions/ADR-0002-autenticacao-firebase.md:3` registra decisão aprovada com implementação adiada; `:13-21` define Firebase + Google, validação de ID Token no BFF, RBAC/ABAC no backend e nenhum papel automático; `:30` mantém contrato + mock.
- `contracts/authorization-contracts.ts:4-17` declara papéis, `AuthContext` e `AccessDecision`, mas **nenhum arquivo de `src/` importa esses contratos** e `AccessDecision` nunca é chamado.
- `src/services/index.ts:1-2` é placeholder de api/auth/storage.
- Identidade visual “João / Agente Cultural” é mock (`Topbar.tsx:34-42`, `DashboardPage.tsx:79-85`).
- `ADR-0003-persistencia-postgresql.md:13-18` documenta container `culturali-postgres`, PostgreSQL 16, volume `culturali_pgdata` e ORM **a definir em ADR separado** (`:16`); `:17` prevê migrations versionadas.
- **Não existem** `docker-compose.yml`, `Dockerfile`, `*.sql`, `migrations/`, `seeds/`, schema Prisma/Drizzle, repositório de persistência ou conexão.

**Contradições a resolver:** `initial-assessment.md:148-159` diz PostgreSQL OFFLINE e frontend inexistente, enquanto `:320-321` diz ACTIVE; `:17-19,109-125` diz que o repositório está vazio; `:351` pede “PARE NO HUMAN GATE 1” enquanto os ADRs dizem “Aprovado”.

---

## 6. Mídia

- `src/lib/media.ts:3-18` concentra 7 URLs `lh3.googleusercontent.com` dos protótipos; comentário `:1-2` cita fallback de gradiente, mas o uso é `<img src>` direto.
- Unica validação de URL existente: whitelist de YouTube em `src/modules/portfolio/schemas.ts:4-28`, exibida como texto em `PortfolioPage.tsx:195`, nunca em `href`/`src`.
- Alt text presente em vários pontos (`ContextPanel.tsx:18`, `DashboardPage.tsx:69,80,170`), mas **não há campo de edição**.
- **Não existem** `<input type="file">`, `FormData`, upload, bucket, CDN próprio, tabela de assets, thumbnails, validação de MIME/tamanho, sanitização de SVG nem serviço de mídia.

---

## 7. Design System

Implementado: `tailwind.config.js:4` (dark mode), famílias `:7-15`, escala tipográfica `:17-32`, raios `:33-46`, cores `:56-78`, motion `:79-90`; CSS variables e glass em `src/styles/index.css:5-23,56-82`; mesh `:45-54`; foco `:118-122`; reduced motion `:142-149`.

Componentes reutilizáveis: `AppShell`, `Sidebar`, `MobileTabBar`, `Topbar`, `HeroBanner`, `ContextPanel` e `src/components/ui/{GlassCard,ActionButton,Field,BottomSheet,StatusBadge,MetricCard,EmptyState,Toast}.tsx`. Em uso efetivo: `Field`, `BottomSheet`, `Toast`, `GlassCard`, `StatusBadge`, `HeroBanner`.

Protótipos e referências: `docs/design/prototype-dashboard-ios.html` (aprovado, `ADR-0004:9`), `docs/design/palco-jornada-cultural.html`, 6 exports em `docs/design/stitch/stitch_palco_fomento_platform/*/code.html` e `culturali_palco_fomento_design_system.md:1-225`. Os protótipos agora têm `noindex` e CDNs com SRI.

**Divergência a decidir:** `ADR-0004:17` prescreve SF Pro Display/Segoe UI; a implementação usa Plus Jakarta Sans (`index.html:9-14`, `tailwind.config.js:7-15`), que também é a escolha do design system Stitch (`culturali_palco_fomento_design_system.md:55-147`). `ADR-0004:22-24` registra conflito de tokens. **Não existe** o diretório `components/` referenciado pelo design system Stitch (`:215-225`).

---

## 8. SEO e renderização pública

`index.html:1-21` tem charset, viewport, theme-color, título e `#root` vazio (`:18`). `src/main.tsx:6-9` usa `createRoot`, sem `hydrateRoot`. **Não existem** SSR, prerender, SSG, meta description, Open Graph, canonical, JSON-LD, robots.txt, sitemap.xml ou título por rota. O HTML inicial não contém conteúdo indexável. Cabeçalhos de segurança existem só no dev server (`vite.config.ts:15-33`); produção depende do host (`README.md:34-45`).

---

## 9. Testes e documentação

Vitest 2.1.9; apenas 2 arquivos e 10 casos:

- `src/modules/applications/utils.test.ts:1-23` — 2 testes de `analyzeFit`;
- `src/modules/portfolio/schemas.test.ts:1-35` — 8 casos de URL/vídeo/realização.

`jsdom` e `@testing-library/react` estão instalados mas não usados. **Não existem** testes de componentes, rotas, provider, navegação, auth, persistência, mídia, SEO, acessibilidade, snapshots, cobertura ou E2E.

Documentação: `ADR-0001..0004`, `README.md`, `docs/engineering/initial-assessment.md` (desatualizado/contraditório) e `docs/security-audit/` (8 páginas, HEAD `2f730b7`). Nenhuma menção a “CMS”, “Studio”, “editor visual” ou “drag-and-drop” em `src/`, `contracts/` ou docs textuais.

---

## 10. Preservar vs. greenfield

### Preservar / reutilizar

Stack e aliases; shell e navegação; tokens, CSS e componentes UI; schemas Zod existentes; tipos de domínio em `WorkspaceProvider.tsx:4-63`; contratos de governança (`reality-boundary.ts`, `authorization-contracts.ts`, `agent-contracts.ts`); protótipos e design system Stitch; 10 testes como semente; CSP de dev como base.

### Não existe — exige decisão/ADR

1. Modelo de conteúdo (página, bloco, revisão, slug, ordem, herança de template).
2. Editor visual, drag-and-drop, edição rica e schema de blocos versionado.
3. Sanitização de HTML/Markdown (F-04).
4. Upload/storage/mídia e tabela de assets.
5. Persistência, ORM, migrations e seeds; container não verificável hoje.
6. BFF/authz para edição e publicação; papéis ainda são só tipos.
7. Renderização pública, SEO e rota `/:slug`.
8. Motor de templates reais e exportação de PDF.
9. Tema persistente e tokens unificados.
10. Ambiente de produção, CSP no host e CI.
11. Governança da working tree (mitigações de segurança ainda não commitadas).

---

## 11. Arquitetura proposta (para aprovação, não implementada)

```text
src/modules/cms/            dashboard, páginas, editor, templates, mídia, revisões
contracts/cms-contracts.ts  Page, Block, Revision, Template, MediaAsset, Publication, SEO
src/modules/cms/renderer/   renderer público com allowlist de blocos, sem eval
BFF (a decidir)             autorização RBAC/ABAC, auditoria, publicação
PostgreSQL (a decidir)      JSON versionado + tabelas de domínio + migrations
Storage (a decidir)         mídia autorizada, SVG sanitizado, URLs controladas
```

Regras mínimas: blocos registrados com `type` e `props` validados por Zod; `content_schema_version`; publicação por snapshot imutável; rascunho nunca altera a versão pública; renderer aceita apenas tipos registrados; nenhum `eval`; componentes culturais especializados consomem contratos de domínio autorizados e nunca expõem dados privados.

---

## 12. Modelo de dados proposto (referência)

- `CMS_PAGE`: `id`, `title`, `slug`, `status`, `template_id`, `created_by`, `updated_by`, `published_at`, `created_at`, `updated_at`.
- `CMS_PAGE_REVISION`: `id`, `page_id`, `version`, `content_schema_version`, `content_json`, `created_by`, `created_at`.
- `CMS_TEMPLATE`: `id`, `name`, `category`, `content_schema_version`, `layout_json`, `status`.
- `CMS_MEDIA`: `id`, `asset_reference`, `title`, `alt_text`, `rights`, `visibility`.
- `CMS_PUBLICATION`: `id`, `page_id`, `revision_id`, `state`, `approved_by`, `published_at`.
- `AUDIT_EVENT`: ator, ação, alvo, versão, horário, motivo.

---

## 13. Matriz de permissões proposta

| Ação | ADMIN | EDITOR | CURADOR | GESTOR | AGENTE | VISITANTE |
|---|---|---|---|---|---|---|
| `cms.page.read` | ✓ | ✓ | ✓ (escopo) | ✓ (escopo) | — | público só se publicado |
| `cms.page.create/update` | ✓ | ✓ | — | — | — | — |
| `cms.page.delete` | ✓ | — | — | — | — | — |
| `cms.page.review` | ✓ | ✓ | ✓ | — | — | — |
| `cms.page.approve` | ✓ | — | ✓ (escopo) | — | — | — |
| `cms.page.publish` | ✓ | — | — | — | — | — |
| `cms.template.manage` | ✓ | ✓ | — | — | — | — |
| `cms.media.manage` | ✓ | ✓ | — | — | — | — |
| `cms.settings.manage` | ✓ | — | — | — | — | — |

Validação obrigatória no BFF; esconder botão não é autorização. Auditoria em toda ação crítica.

---

## 14. Plano de implementação

| Fase | Entrega | Gate |
|---|---|---|
| CMS-00 | Este diagnóstico | aprovação do plano e do ADR do CMS |
| CMS-01 | Contratos versionados e persistência | ADR de ORM/migrations + auth/BFF |
| CMS-02 | Dashboard CMS e listagens | aprovação de UX |
| CMS-03 | Visual Builder MVP (blocos, canvas, propriedades, rascunho, preview) | aprovação de sanitação e teclado |
| CMS-04 | Templates | aprovação de biblioteca inicial |
| CMS-05 | Mídia | ADR de storage e política de direitos |
| CMS-06 | Blog e SEO | decisão de SSR/prerender |
| CMS-07 | Revisões, aprovação e publicação | RBAC/ABAC no backend |
| CMS-08 | Segurança, testes, acessibilidade, performance | revisão independente |
| CMS-09 | Integração com website e domínios | contratos autorizados |
| CMS-10 | Documentação e evidências | aceite final |

---

## 15. Critérios de aceite

1. Entrar no painel como administrador autenticado.
2. Criar página e selecionar template.
3. Adicionar blocos pelo painel esquerdo.
4. Arrastar e reordenar blocos; alternativas por teclado.
5. Editar conteúdo visualmente e ajustar estilos.
6. Alternar desktop/tablet/mobile.
7. Salvar rascunho e reabrir sem perda.
8. Usar imagens autorizadas com alt text e direitos.
9. Configurar SEO e preview de busca.
10. Solicitar revisão; publicar somente com permissão.
11. Visualizar a página pública renderizada.
12. Restaurar revisão anterior.
13. Consultar histórico de alterações com ator e horário.
14. Nenhum bloco com JavaScript arbitrário.
15. Testes e evidências compatíveis com Reality Boundary.

---

## 16. Riscos

- ** Alto:** authz ainda é só tipo; publicar sem BFF criaria bypass de papéis (F-03).
- **Alto:** sem sanitização, conteúdo rico reintroduz XSS (F-04).
- **Alto:** sem SSR/prerender, páginas públicas não terão HTML indexável.
- **Médio:** Docker offline hoje; schema do banco não pode ser confirmado em 27/11.
- **Médio:** `initial-assessment.md` e ADRs contraditórios podem gerar decisão errada.
- **Médio:** working tree com mitigações de segurança não commitadas; zips na raiz devem continuar fora do commit.
- **Baixo:** conflito de tipografia entre ADR-0004 e implementação/Stitch.

---

## 17. Estratégia de testes

- **Unitários:** schemas de bloco, serialização/versionamento, normalização de props, transições editoriais, matriz de permissões.
- **Integração:** salvar/recuperar página, revisões, upload autorizado, preview, publicação, rollback, authz, PostgreSQL.
- **E2E:** criar página, inserir/reordenar bloco, editar texto, estilo, viewport, salvar, reabrir, preview, publicar, restaurar versão.
- **Acessibilidade:** edição por teclado, foco, leitor de tela, contraste, labels, modais.
- **Segurança:** XSS, prompt/HTML injection, IDOR, validação de URL, limites de upload, CSP.

---

## 18. Gates humanos obrigatórios

| Gate | Decisão necessária antes de agir |
|---|---|
| G-CMS-1 | Aprovar este diagnóstico e criar ADR do CMS (modelo, blocos, sanitação, mídia, SEO, authz, ORM). |
| G-CMS-2 | Aprovar implementação de ADR-0002 (Firebase/BFF) e a política RBAC/ABAC de edição/publicação. |
| G-CMS-3 | Aprovar ORM, migrations e rotação da senha local; confirmar Docker/schema em tempo real. |
| G-CMS-4 | Aprovar estratégia de renderização pública (SSR/prerender/SSG) e metadados. |
| G-CMS-5 | Aprovar storage de mídia, direitos e sanitização de SVG. |
| G-CMS-6 | Resolver ADR-0004 vs. implementação e atualizar `initial-assessment.md`. |
| G-CMS-7 | Aprovar commit da frente de segurança antes de iniciar CMS-01; **sem push**. |

---

## 19. Relação com a frente de segurança em andamento

Fora do escopo do CMS, mas no mesmo working tree: `.env.example`, ADR-0002/0003, `README.md`, `vite.config.ts`, protótipos com SRI/noindex e `docs/security-audit/` foram mitigados. `npm run typecheck`, `npm test` (10/10) e `npm run build` passaram em 27/11; PDF reemitido e verificado como **APROVADO**. F-03 (autorização executável) permanece aberto e depende de G-CMS-2.
