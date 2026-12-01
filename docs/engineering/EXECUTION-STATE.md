# Estado da execução — CULTURALI

**Atualizado em:** 01/12/2026 · **Branch:** `main` · **HEAD:** `2f730b7` · **Commit de baseline:** pendente

| Fase | Estado | Evidência | Próximo gate |
|---|---|---|---|
| F0 — diagnóstico | `CONCLUÍDO` / aprovado | `backlog-v1-f0-diagnostico.md` | — |
| F1 — fundação P1-A | `IMPLEMENTADO LOCALMENTE`, `TESTADO` | `f1/F1-01-fundacao-p1-a.md` | Human Gate 2 |
| F2 — domínio cultural | `NÃO INICIADO` | — | após Gate 2 |
| F3 — Guia público | `NÃO INICIADO` | — | após F2 |
| F4 — Palco & Fomento real | `NÃO INICIADO` | — | após F2/F3 |
| F5 — evidências/curadoria/CMS | `NÃO INICIADO` | — | após F4 |
| F6 — inteligência | `NÃO INICIADO` | Hermes `NOT_CONFIGURED` | após F5 |
| F7 — grafo/impacto | `NÃO INICIADO` | — | após F6 |
| F8 — homologação | `NÃO INICIADO` | — | após F7 |
| F9 — operação | `NÃO INICIADO` | — | após F8 |

## Delta atual

- **D1 — banco real:** concluído (PostgreSQL 16.16, 3 migrations, seeds idempotentes).
- **D2 — BFF mínimo:** concluído em dev local (health, taxonomias, territórios, sessão, `/me`, `access-check`).
- **D3 — auth/auditoria:** estrutura concluída; Firebase `NOT_CONFIGURED`; auditoria executável e testada.
- **D4 — RLS/tenant:** não iniciado.
- **D5 — integração SPA→BFF:** não iniciado.
- **D6 — acesso demonstrativo:** concluído em 01/12/2026 (formulário `/login`, sessão em `sessionStorage`, token simbólico e guarda de UX em `/app`). **Não é autenticação real.** Ver `auth/demo-session.md`.

## Verificações correntes

- `npm run typecheck`: OK (01/12/2026)
- `npm test -- --reporter=dot`: 60/60 (01/12/2026)
- `npm run build`: OK (01/12/2026)
- Acesso demonstrativo verificado em navegador: redirect, login, reload e logout (01/12/2026).
- BFF local encerrado; porta 3001 livre (28/11/2026).
- PostgreSQL local ativo em 28/11/2026; **não revalidado em 30/11–01/12** (Docker offline em 30/11/2026).

## Fronteira

Não há sessão real, dado real, publicação, deploy, RLS, guarda de servidor na SPA ou IA conectada. Existe apenas uma **sessão demonstrativa local** (sem valor de autenticação). Nenhum item F2–F9 foi declarado implementado.
