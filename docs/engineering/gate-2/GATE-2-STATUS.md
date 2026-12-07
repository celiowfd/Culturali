# Gate 2 - Status

**Atualizado em:** 07/12/2026  
**Estado geral:** BLOCKED (config externa) / IN PROGRESS (preparacao in-repo)

| Delta | Descricao | Status | Evidencia | Bloqueio |
|---|---|---|---|---|
| G2-00 | Baseline/Git/docs | DONE (in-repo) | baseline + typecheck + 117 testes OK; commits locais ate ff7b2e8 | sem push (nao solicitado) |
| G2-01 | Configuracao externa | BLOCKED | matriz `G2-01-config-matrix.md`; Docker offline; Firebase NOT_CONFIGURED | BLK-001/002/003 |
| G2-02 | PostgreSQL real | BLOCKED | Docker offline; nao revalidado | BLK-001 |
| G2-03 | Firebase Client | PARTIAL (skeleton) | `src/services/auth/*` + testes; SDK client nao instalado | BLK-002 + decisao instalacao SDK |
| G2-04 | Firebase Admin/BFF Auth | PARTIAL (BFF existe) | `server/auth.mjs` + app routes; NOT_CONFIGURED | BLK-002/003 |
| G2-05 | RBAC/ABAC server-side | SPECIFIED + PARTIAL IN CODE | `server/authorization.mjs` + 11 testes; matriz `G2-05-rbac-abac-matrix.md` | G2-04 para identidade real |
| G2-06 | Tenant/RLS | SPECIFIED | `G2-06-tenant-rls-spec.md`; sem RLS no DB | G2-02/G2-04/G2-05 |
| G2-07 | Auditoria servidor | NOT STARTED | audit local demo existe | G2-04/G2-06 |
| G2-08 | Evidence Vault server-side | NOT STARTED | upload local demo existe | G2-04/G2-06 |
| G2-09 | Secret Management | NOT STARTED | cofre local demo existe | G2-01 |
| G2-10 | E2E automatizado | NOT STARTED | E2E manual parcial | G2-03/04 |
| G2-11 | CI/quality gates | PARTIAL (skeleton local) | .github/workflows/ci.yml (typecheck+test+build; sem deploy) | nao verificado no GitHub (sem push) |
| G2-12 | Observabilidade | NOT STARTED | logs basicos | G2-04 |
| G2-13 | Homologacao | NOT STARTED | - | gates anteriores |
| G2-14 | Prontidao release | NOT STARTED | - | G2-13 |

## Proxima acao segura

- Aguardar desbloqueio externo: Docker + Firebase/env.
- Com G2-02/04 prontos: implementar enforcement real por rota, RLS e auditoria servidor.
- Manter fail-closed em staging/producao (BLK-008 mitigado em codigo).
