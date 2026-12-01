# ADR-0009 — Superfície pública do Culturali

**Status:** Superado no mapa de rotas por ADR-0011 (27/11/2026); demais princípios permanecem  
**Data:** 27/11/2026  
**Contexto:** Culturali / Home pública e Agenda Cultural

## Contexto

O protótipo `index_home.html` descreve uma Home institucional com agenda, eventos, agentes próximos, busca, onboarding, newsletter e preparação PWA. A proposta recomenda consolidar essa Home como superfície pública oficial sem misturar rotas abertas com o dashboard operacional do Agente Cultural. Hoje não há Firebase, BFF, PostgreSQL aplicado, serviço de newsletter, push, SSR ou política de SEO aprovada.

## Decisão

- A superfície pública vive em rotas próprias sob `/publico`, com shell visual separado do `AppShell` operacional (`src/modules/public/PublicShell.tsx`).
- O dashboard Palco & Fomento permanece em `/`; o link da área pública para o dashboard é explícito e rotulado como demonstrativo.
- Conteúdo, eventos, agentes e oportunidades exibidos são **fictícios e locais** (`src/modules/public/data.ts`). Nenhuma chamada de rede é feita.
- O onboarding público tem três etapas (identidade, trajetória, autorização), validação Zod/React Hook Form e **nenhum envio ou persistência**.
- Newsletter exige consentimento explícito no formulário, mas apenas exibe status demonstrativo; push é uma interface explicativa, sem solicitar permissão ao navegador.
- O manifesto PWA em `public/manifest.webmanifest` é preparação estática. Não há service worker, instalação verificada ou assinatura de push.
- Enquanto não houver ADR de renderização pública/SEO, a SPA pública permanece com `noindex,nofollow` e `robots.txt` restritivo. Isso não a torna privada; apenas evita indexação indevida do protótipo.
- Dados públicos reais só entrarão quando vierem de contratos autorizados do Guia Cultural, via BFF com autorização executável (ADR-0007). Nunca por arrays hardcoded.
- Firebase Authentication/Google, vínculo com PostgreSQL e double opt-in da newsletter continuam adiados conforme ADR-0002 e ADR-0007.

## Consequências

- Positivas: separação clara entre descoberta pública e operação, interface navegável sem custo de backend, rótulos explícitos de demonstração.
- Negativas: não há SEO renderizado no servidor, não há dados reais nem cadastro persistente; a Home não pode ser declarada oficial em produção.

## Evidência

- `index_home.html` (protótipo recebido em 27/11/2026).
- `src/modules/public/` e `src/app/App.tsx`.
- `public/manifest.webmanifest`, `public/robots.txt`, `index.html`.
- ADR-0002, ADR-0005, ADR-0007 e ADR-0008.
