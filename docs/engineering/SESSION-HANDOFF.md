# SESSION HANDOFF - Culturali

**Atualizado em:** 07/12/2026  
**HEAD:** (ver git log; commits locais sem push)  
**Estado:** Gate 2 BLOQUEADO externamente; preparacao in-repo avancou.

## Ultimo concluido
- v6.0 FINAL + v6.1 FINAL directive salvos no repo/Obsidian (`prompts/`).
- BLK-008 mitigado em codigo (fail-closed staging/production por `VITE_APP_ENV`), inclusive `VITE_AUTH_MODE=demo` explicito; sessao demo stale descartada em ambiente estrito.
- G2-01 matriz criada: `docs/engineering/gate-2/G2-01-config-matrix.md`.
- G2-05 RBAC/ABAC: matriz + testes ampliados (`server/authorization.test.mjs`, 11 testes). Codigo limpo de mojibake.
- G2-06 tenant/RLS: spec criada (`docs/engineering/gate-2/G2-06-tenant-rls-spec.md`).
- Knowledge Bridge sync aplicado (docs espelhados para Obsidian REPOSITORY-DOCS).
- Security Ops Master salvo (`prompts/CULTURALI-SECURITY-OPS-MASTER-v1.0.md`).

## Validacao (ultima, 07/12/2026)
- `cmd /c npm run typecheck` — OK
- `cmd /c npm test -- --reporter=dot` — **123/123 passed, 28 files**
- `cmd /c npm run build` — OK (warning chunk >500kB, conhecido)

## Bloqueios externos (human action)
- BLK-001: Docker offline (Postgres nao revalidado).
- BLK-002/003: Firebase/env nao configurados.
- BLK-004/005/006: RLS/tenant, auditoria servidor, Evidence Vault server-side pendentes.
- BLK-007: CI/producao nao verificados.
- BLK-008: mitigado em codigo, pendente validacao em ambiente real.

## Ultimo concluido (continuacao)
- G2-11: skeleton CI criado (.github/workflows/ci.yml, typecheck+test+build, sem deploy). Nao verificado no GitHub (sem push).

## Ultimo concluido (continuacao)
- VR: npm audit --omit=dev executado (07/12/2026). Achados registrados em docs/engineering/security/VULNERABILITY-REGISTER.md (react-router-dom 6.x / websocket-driver transitivo). Nenhum fix automatico aplicado.

## Ultimo concluido (continuacao)
- G2-06: draft RLS/tenant criado (SQL + checklist), NAO APLICADO. Requer G2-02/G2-04 antes de aplicar.

## Ultimo concluido (continuacao)
- BFF: endpoints POST /api/v1/taxonomies e /api/v1/territories com auth+RBAC+audit+validacao (store mock em testes; DB real depende G2-02/G2-04).

## Proxima acao segura
1. Humano: Docker + Postgres + Firebase + env local seguro (G2-01 externo).
2. Quando disponivel: G2-02 Postgres live (migrations/seeds/health) com evidencia.
3. In-repo: mapear rotas BFF -> acoes RBAC/ABAC e adicionar testes de contrato por endpoint (G2-05).
4. Apos G2-04: RLS/policies + testes negativos de isolamento (G2-06).

## Regra
No evidence = no claim. Nao commitar/push/deploy sem autorizacao explicita.



