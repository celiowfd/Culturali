# ADR-0011 — Mapa de rotas do Website público e do app operacional

**Status:** Aceito (Human Gate 1 — 27/11/2026)  
**Data:** 27/11/2026  
**Contexto:** Substitui a estratégia `/publico` do ADR-0009 por mapa completo de rotas

## Contexto

O ADR-0009 implementou a Home pública sob `/publico`, separada do dashboard em `/`. O prompt de integração lista rotas institucionais nuas (`/sobre`, `/agenda`, `/cadastro`, etc.) e exige que a Home não exiba o dashboard privado como se autenticada estivesse. O usuário escolheu “Redesenhar mapa completo”.

## Decisão

- Website público assume a raiz: `/` é a Home institucional.
- Rotas públicas: `/sobre`, `/como-funciona`, `/agentes`, `/projetos`, `/territorios`, `/guia`, `/agenda`, `/oportunidades`, `/busca`, `/blog`, `/contato`, `/login`, `/cadastro`, `/privacidade`, `/termos`, `/lgpd`.
- O dashboard operacional Palco & Fomento passa a viver sob `/app`: `/app`, `/app/jornada`, `/app/agenda`, `/app/radar`, `/app/inscricoes`, `/app/portfolio`.
- `PublicShell` envolve somente rotas públicas; `AppShell` envolve somente `/app/*`. Nenhuma rota renderiza ambos.
- Links internos antigos (`/publico*`, `/jornada`, `/agenda` operacional etc.) são atualizados no mesmo delta; não são mantidos aliases duplicados.
- `/login` é uma tela explicativa: não há Firebase, Google Login, sessão ou BFF neste ciclo.
- Wildcard público redireciona para `/`; wildcard operacional redireciona para `/app`.

## Consequências

- Positivas: mapa único, sem duplicação; URL raiz condiz com a proposta do hotsite.
- Negativas: quebra de bookmarks antigos `/publico*` e `/agenda` operacional; links externos precisam de revisão. A mudança é deliberada e aprovada.
- ADR-0009 permanece como registro histórico da fase anterior; esta decisão o supera apenas no mapa de rotas.

## Evidência

- `src/app/App.tsx`, `src/modules/public/PublicShell.tsx`, `src/components/layout/Sidebar.tsx`, `MobileTabBar.tsx`, `AppShell.tsx`.
- Testes de navegação e build executados após a alteração.
