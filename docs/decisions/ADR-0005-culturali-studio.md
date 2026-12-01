# ADR-0005 — Culturali Studio (CMS visual nativo)

**Status:** Aceito para implementação (Human Gate — sequência autorizada em 27/11/2026)  
**Data:** 27/11/2026  
**Contexto:** Culturali / Palco & Fomento — Fase CMS-00

## Contexto

O diagnóstico `docs/engineering/cms-studio/CMS-00-diagnostico.md` confirmou que todo o conteúdo da aplicação vive em arrays hardcoded e `useState` em `src/app/providers/WorkspaceProvider.tsx`, que não existem contratos de página/bloco/revisão/publicação, e que não há editor, sanitização, storage, BFF, SSR ou SEO operacional. A especificação do CMS exige edição visual sem substituir a plataforma por WordPress.

## Decisão

- Construir o **Culturali Studio como módulo nativo** em `src/modules/cms/`, integrado ao shell e ao Design System aprovado (ADR-0004). **WordPress/Elementor são apenas referência de interação.**
- Contratos versionados em `contracts/cms-contracts.ts`: `CMS_PAGE`, `CMS_PAGE_REVISION`, `CMS_TEMPLATE`, `CMS_MEDIA`, `CMS_PUBLICATION`, `SEO` e blocos com `content_schema_version`.
- Blocos são tipos registrados com `props` validadas por Zod. O renderer público aceita **apenas** tipos registrados e **nunca** usa `eval` ou HTML arbitrário.
- Conteúdo rico passa por sanitização obrigatória antes de ser exibido ou publicado. JavaScript inserido por usuário é bloqueado por política.
- Rascunho é imutável em relação à versão pública: publicação gera snapshot/revisão nova. Histórico registra ator, versão, horário e motivo.
- Templates iniciais seguem a biblioteca aprovada (Homepage, Sobre, Landing de Projeto, Evento, Artigo, Oportunidades, Portfólio, Organização).
- Componentes culturais especializados consomem contratos de domínio **autorizados** e nunca expõem campos privados.
- A estratégia de renderização pública (SSR/prerender/SSG) e SEO será decidida em ADR próprio na Fase CMS-06; até lá, não declarar página pública indexável.
- Autorização de edição/publicação segue ADR-0007; persistência segue ADR-0008.

## Consequências

- Positivas: CMS coerente com a identidade Culturali, contratos versionados, superfície de XSS reduzida, evolução incremental por fases.
- Negativas: é greenfield dentro do repositório; exige BFF, storage e publicação controlada antes de virar operacional. A Fase CMS-01 entrega estrutura e migrations, não persistência ativa sem Docker/BFF.

## Evidência

- `docs/engineering/cms-studio/CMS-00-diagnostico.md`.
- `docs/design/prototype-dashboard-ios.html` e `docs/design/stitch/stitch_palco_fomento_platform/`.
- ADR-0001 (monólito modular), ADR-0004 (design system), ADR-0007 (autorização), ADR-0008 (persistência).
