# Gate 2 — Status

**Atualizado em:** 06/12/2026  
**Estado geral:** BLOCKED (config externa) / IN PROGRESS (preparação in-repo)

| Delta | Descrição | Status | Evidência | Bloqueio |
|---|---|---|---|---|
| G2-00 | Baseline/Git/docs | IN PROGRESS | BASELINE.md, WORKING-TREE-REVIEW.md, typecheck+110 testes OK | commit não autorizado |
| G2-01 | Configuração externa | BLOCKED | Docker offline; Firebase NOT_CONFIGURED; sem env seguro validado | BLK-001/002/003 |
| G2-02 | PostgreSQL real | BLOCKED | Docker offline; não revalidado | BLK-001 |
| G2-03 | Firebase Client | PARTIAL (skeleton) | `src/services/auth/*` + testes; SDK client não instalado | BLK-002 + decisão instalação SDK |
| G2-04 | Firebase Admin/BFF Auth | PARTIAL (BFF existe) | `server/auth.mjs` + app routes; NOT_CONFIGURED | BLK-002/003 |
| G2-05 | RBAC/ABAC server-side | NOT STARTED | contratos existem; enforcement real pendente | G2-04 |
| G2-06 | Tenant/RLS | NOT STARTED | — | G2-02/G2-05 |
| G2-07 | Auditoria servidor | NOT STARTED | audit local demo existe | G2-04/G2-06 |
| G2-08 | Evidence Vault server-side | NOT STARTED | upload local demo existe | G2-04/G2-06 |
| G2-09 | Secret Management | NOT STARTED | cofre local demo existe | G2-01 |
| G2-10 | E2E automatizado | NOT STARTED | E2E manual parcial | G2-03/04 |
| G2-11 | CI/quality gates | NOT STARTED | — | G2-00 |
| G2-12 | Observabilidade | NOT STARTED | logs básicos | G2-04 |
| G2-13 | Homologação | NOT STARTED | — | gates anteriores |
| G2-14 | Prontidão release | NOT STARTED | — | G2-13 |

## Próxima ação autorizada (segura)

- Finalizar G2-00: revisão de working tree + docs de estado (feito) e aguardar autorização para commits atômicos.
- Preparar G2-01/G2-03 em modo in-repo: docs setup, skeleton Firebase, política fail-closed por ambiente (pendente de decisão).
- Bloqueados externamente: subir Docker/Postgres, configurar Firebase/env.
