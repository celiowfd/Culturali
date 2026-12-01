# CULTURALI WEBSITE INTEGRATION REPORT

**Data:** 27/11/2026  
**Branch:** `main` · **HEAD:** `2f730b7`  
**Gate:** Human Gate 1 aprovado para as decisões de rotas, marca provisória e avaliação WordPress. Nenhum commit, push, deploy, migração, instalação de WordPress ou alteração de autenticação foi executado.

## 01 Executive Summary

O hotsite `culturali-hotsite-marca-v2.zip` foi localizado, extraído em diretório temporário fora do repositório, lido e comparado com a aplicação React existente. O Website público foi consolidado na raiz (`/`), com mapa completo de rotas, símbolo patrimonial provisório, tipografia institucional e assets locais. O dashboard operacional foi preservado e movido para `/app`. WordPress não foi instalado: o tema citado no prompt não foi localizado.

**Status geral:** `IMPLEMENTED`, `TESTED`, `CONFIGURED`; **não** `PRODUCTION_VERIFIED`.

## 02 Repository Assessment

| Item | Situação |
|---|---|
| Stack | React 18 + TypeScript + Vite 5 + Tailwind 3 + React Router 6 + RHF + Zod + Lucide |
| Backend/BFF | Inexistente; estado em memória via `WorkspaceProvider` — `BLOCKED` |
| Autenticação | Nenhuma; ADR-0002/0007 pendentes — `BLOCKED` |
| Banco | Migrations versionadas, não aplicadas; Docker offline em 27/11 — `BLOCKED` |
| Design System | ADR-0004 operacional; ADR-0010 institucional para o Website |
| CMS | Contratos e schemas nativos, sem editor operacional — `IMPLEMENTED` parcial |
| Deploy | Sem Dockerfile, CI/CD ou hosting — `BLOCKED` |

## 03 Imported Files

| Artefato | Resultado |
|---|---|
| `culturali-hotsite-marca-v2.zip` | `SPECIFIED`, `IMPLEMENTED` por adaptação; 12 entradas inspecionadas |
| `index_home.html` | `SPECIFIED`, igual ao `index.html` do zip (SHA-256 `FAD891CB...CD44`) |
| `public/assets/brand/*` | `IMPLEMENTED`, 7 derivados copiados |
| `culturali-tema-wordpress-v1.zip` | `BLOCKED` — ausente |
| `culturali-site-v2/index.html` | `BLOCKED` — ausente |
| `Culturali_Manual_de_Marca_v2.0(1).pdf` | `BLOCKED` — ausente |
| `CULTURALI-ARCHITECTURE-MASTER-v4.0/.v4.1` | `BLOCKED` — ausentes |
| Master SVG oficial | `BLOCKED` — ausente |

Zips permanecem fora do working set de commit. Nenhum arquivo foi movido apenas por semelhança de nome.

## 04 Brand Compliance

- Paleta institucional aplicada em variáveis CSS e classes públicas — `IMPLEMENTED`.
- Montserrat Alternates, Montserrat, Cinzel e JetBrains Mono adicionados ao Tailwind e ao HTML — `CONFIGURED`.
- Símbolo patrimonial de referência usado no header, footer, favicon e manifesto, sempre rotulado como provisório — `IMPLEMENTED`.
- Cores operacionais continuam restritas ao dashboard — `IMPLEMENTED`.
- Conformidade integral com o Manual v2.0 não pode ser afirmada: PDF não localizado — `BLOCKED`.

## 05 Architecture Comparison

O hotsite é estático (HTML/CSS/JS); o repositório é SPA React. A stack não foi alterada. O JS do hotsite foi classificado como `IGNORE_WITH_REASON`: menu, newsletter e push já existem em React sem `innerHTML`. O CSS foi tratado como referência de tokens, não como runtime.

## 06 File Mapping

| Origem | Destino | Ação |
|---|---|---|
| `index.html` do zip | `src/modules/public/PublicHomePage.tsx` + páginas derivadas | `ADAPT` |
| `style.css` | `src/styles/index.css`, `tailwind.config.js` | `ADAPT` |
| `script.js` | — | `IGNORE_WITH_REASON` |
| `cadastro.html` | `src/modules/public/PublicSignupPage.tsx`, `schemas.ts` | `ADAPT` |
| `manifest.webmanifest` | `public/manifest.webmanifest` | `ADAPT` |
| `assets/*` | `public/assets/brand/` | `REUSE` |

## 07 Website Changes

- Mapa completo sob `/`: Home, Sobre, Como funciona, Agentes, Projetos, Territórios, Guia, Agenda, Oportunidades, Busca, Blog, Contato, Login, Cadastro, Privacidade, Termos e LGPD — `IMPLEMENTED`, `TESTED`.
- Dashboard para `/app` e sub-rotas — `IMPLEMENTED`.
- `PublicShell` independente de `AppShell` — `IMPLEMENTED`.
- Seções adicionais de territórios, Chiquitinho e blog na Home — `IMPLEMENTED`.
- Dados fictícios e rótulos de demonstração — `IMPLEMENTED`.

## 08 WordPress Strategy

`BLOCKED`. Tema ausente; nenhuma instalação ou ativação. Avaliação documentada em `docs/engineering/wordpress/WP-00-avaliacao.md` e ADR-0012. Se adotado, terá banco próprio e falará com o domínio somente via BFF (ADR-0013).

## 09 CMS Integration

Culturali Studio permanece como decisão vigente (ADR-0005). Contratos, registry de 42 blocos e schemas Zod existem; editor, preview e publicação não são operacionais — `IMPLEMENTED` parcial. Blog público usa rascunhos locais, não CMS.

## 10 Onboarding

Três etapas com validação por etapa, e-mail, autorização de campos públicos, revisão humana e consentimento de privacidade — `IMPLEMENTED`, `TESTED`. Nenhum dado é enviado ou persistido — `HEALTHY`. Login Google/Firebase/BFF permanece `BLOCKED`.

## 11 Agenda / Newsletter / PWA

- Agenda com calendário mensal, cidades e categorias — `IMPLEMENTED`, `TESTED`.
- Newsletter com consentimento e status local, sem envio — `IMPLEMENTED`.
- Manifesto PWA com assets locais — `CONFIGURED`. Service worker, instalação verificada e push — `BLOCKED`.
- `noindex,nofollow` e `robots.txt` restritivo mantidos até ADR de SEO — `CONFIGURED`.

## 12 Tests

Executados em 27/11/2026:

- `npm run typecheck` — OK.
- `npm test -- --reporter=dot` — **9 arquivos, 38 testes aprovados**.
- `npm run build` — OK; `dist/index.html` 1,90 kB, CSS 37,68 kB, JS 467,28 kB.
- Vite dev HTTP 200 em `/`, `/sobre`, `/agenda`, `/app`, asset PNG, manifesto e robots.

Não executados: navegação em navegador real, Lighthouse, testes de WordPress, PHP lint, accessibility audit completo — `BLOCKED`.

## 13 Security

- CSP do dev server mantida; política de produção documentada no README — `CONFIGURED`.
- Nenhum `fetch`, `localStorage` ou `sessionStorage` na superfície pública — `IMPLEMENTED`.
- **Atualização 01/12/2026:** o acesso demonstrativo em `/login` grava sessão em `sessionStorage`; não há `fetch`, autenticação real ou token válido no BFF.
- F-03 (autorização não executável) permanece aberto — `BLOCKED`.
- Auditoria anterior em `docs/security-audit/`; nenhuma nova auditoria foi feita nesta frente.

## 14 Accessibility

- Navegação por teclado, foco visível, `aria-label`, `aria-current`, `aria-expanded`, `role=tablist` e textos alternativos vazios em imagens decorativas — `IMPLEMENTED`.
- Contraste e leitura por leitor de tela não verificados em navegador real — `BLOCKED`.

## 15 Performance

Build concluído sem erros. Bundle JS cresceu de ~444 kB para ~467 kB pelo conteúdo adicional — `HEALTHY`. Imagens locais reduz dependência de URLs remotas no Website. Métricas de campo (`LCP`, `CLS`) não medidas — `BLOCKED`.

## 16 Git Changes

Working tree permanece sujo, sem commit. Arquivos alterados incluem `src/app/App.tsx`, `src/components/layout/*`, `src/styles/index.css`, `tailwind.config.js`, `index.html`, `src/lib/media.ts` e documentação. Novos diretórios: `public/assets/brand/`, `src/modules/public/`, `docs/engineering/wordpress/`. Zips não incluídos. Rollback: descartar alterações do working tree ou restaurar `2f730b7`; nenhum snapshot externo foi necessário porque não houve commit.

## 17 Reality Boundary

`SPECIFIED` ≠ `IMPLEMENTED` ≠ `TESTED` ≠ `ACTIVE` ≠ `PRODUCTION_VERIFIED`. O Website é demonstrativo, não indexado, sem backend, sem dados reais e sem publicação oficial.

## 18 Limitations

- Manual de marca, master SVG, tema WordPress e arquiteturas v4.x ausentes.
- Símbolo patrimonial é raster provisório.
- Textos institucionais e minutas legais não revisados juridicamente.
- Sem SSR/prerender; SEO não resolvido.
- Sem service worker, newsletter real, push, Firebase ou PostgreSQL ativo.

## 19 Blockers

- `G-WP-1`: tema WordPress para inspeção.
- `G-PUB-2`: master SVG e aprovação final de marca.
- `G-PUB-3`: decisão de renderização/SEO.
- `G-PUB-4`: BFF e contrato de dados públicos autorizados.
- `G-PUB-5`: serviço de newsletter e push com consentimentos próprios.
- `G-PUB-6`: testes reais de navegador, contraste e leitor de tela.
- `F-03`: autorização executável pendente.

## 20 Recommended Next Step

Solicitar aprovação humana para: (1) master SVG oficial, (2) envio do tema WordPress, (3) ADR de SEO, e (4) commit de baseline contendo código, testes e documentação — sem os zips da raiz. Até lá, manter as rotas e os rótulos demonstrativos.

**NO EVIDENCE = NO CLAIM.**
