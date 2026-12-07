# CULTURALI - RELATORIO COMPLETO DO PROJETO

**Data de referencia:** 07/12/2026  
**Repositorio:** `E:\GITHUB\Culturali`  
**Branch:** `main` | **HEAD:** `d5d16b2` (`docs(prompt): adiciona Security Ops Master adaptado ao Culturali`)  
**Idioma:** portugues brasileiro  
**Regra operacional:** **NO EVIDENCE = NO CLAIM**

> Este documento consolida o estado real do projeto a partir de codigo, docs, comandos executados e commits locais. Nenhuma afirmacao de producao, integracao externa ativa, autenticacao real, RLS aplicada ou persistencia server-side verificada e feita sem evidencia.

## 1. Sumario executivo

O Culturali possui duas superficies separadas na mesma SPA React:

1. **Website publico demonstrativo** (`/`) - rotas publicas, conteudo ficticio, formularios locais sem envio/persistencia real.
2. **Palco & Fomento** (`/app`) - dashboard/jornada/agenda/radar/inscricoes/portfolio, estado em memoria (demo).

Base de engenharia consolidada em repo: contratos, ADRs, migrations versionadas (nao reaplicadas nesta sessao), BFF Node/ESM, politica RBAC/ABAC em codigo + testes, skeleton Firebase client, adapter SPA->BFF com fail-closed por ambiente, Knowledge Bridge Obsidian, prompts master v6.0 e Security Ops.

**Nao existe:** auth real configurada, PostgreSQL revalidado/aplicado nesta sessao, RLS/tenant ativo, auditoria servidor, Evidence Vault server-side, CI/producao verificada, deploy, IA/Hermes conectado.

**Status geral:** IMPLEMENTED + TESTED (local). **Nao:** CONFIGURED externo completo, ACTIVE em producao, PRODUCTION_VERIFIED.

## 2. Vocabulario

| Status | Significado |
|---|---|
| SPECIFIED | Definido em doc/contrato/ADR. |
| IMPLEMENTED | Existe codigo no repo. |
| TESTED | Passou em comando automatizado registrado. |
| CONFIGURED | Config presente; sem prova de servico externo ativo. |
| VERIFIED | Verificado com evidencia no ambiente indicado. |
| BLOCKED | Impedido por dependencia externa/gate/ausencia de evidencia. |
| PRODUCTION_VERIFIED | Verificado em producao. |

## 3. Linha do tempo (resumo)

| Data | Marco | Evidencia |
|---|---|---|
| 26-27/11/2026 | Fundacao F0-F1, website/app demo, ADRs, contratos, testes 38/38 | commits/docs historicos |
| 05-06/12/2026 | Gate 2 readiness, adapter SPA->BFF, Firebase skeleton, auditoria/cofre demo, baseline 110/110 | commits `8970ebe..5a15aad` |
| 07/12/2026 | Obsidian Knowledge Bridge + v6.0 + BLK-008 fail-closed + G2-01/G2-05/G2-06 docs + Security Ops prompt | commits `2b177c1..d5d16b2` |

## 4. Stack real

| Camada | Tecnologia | Status |
|---|---|---|
| Frontend | React 18, TypeScript, Vite 5, Tailwind 3, Router 6 | IMPLEMENTED/TESTED |
| Forms/validacao | React Hook Form + Zod | IMPLEMENTED/TESTED |
| Testes | Vitest + jsdom + Testing Library | IMPLEMENTED/TESTED |
| BFF | Node ESM (`server/app.mjs`) | IMPLEMENTED/TESTED local |
| Auth | Demo local + Firebase skeleton (NOT_CONFIGURED) | DEMO/PARTIAL |
| DB | PostgreSQL previsto; migrations versionadas; nao revalidado | BLOCKED |
| Deploy/CI | Nao verificado | BLOCKED/UNKNOWN |

## 5. Arquitetura (atual)

- `PublicShell` (`/`) e `AppShell` (`/app`) separados.
- Auth demo via `sessionStorage`; adapter `demo|bff` com fallback explicito local e **fail-closed em staging/production** (`VITE_APP_ENV`).
- BFF expoe health/session/me/access-check e usa policy RBAC/ABAC (`server/authorization.mjs`).
- Frontend guards = UX; autorizacao real deve ficar no BFF/DB (ADR-0007).

## 6. Validacao executada (07/12/2026)

| Comando | Resultado |
|---|---|
| `cmd /c npm run typecheck` | OK |
| `cmd /c npm test -- --reporter=dot` | **117 testes passed, 27 arquivos** |

Observacao: execucao local anterior de build foi reportada como OK com warning de chunk >500kB (nao reexecutada nesta atualizacao de relatorio).

## 7. Seguranca e Gate 2

### Mitigado em codigo
- **BLK-008:** fallback demo bloqueado em `staging/production` quando `VITE_AUTH_MODE=bff` e auth real indisponivel (`resolveAuthMode` => `blocked`).

### Parcial / especificado
- **G2-05 RBAC/ABAC:** policy em codigo + 11 testes; matriz `docs/engineering/gate-2/G2-05-rbac-abac-matrix.md`.
- **G2-06 RLS/tenant:** spec `docs/engineering/gate-2/G2-06-tenant-rls-spec.md` (nao implementado).
- **G2-01:** matriz de config externa `docs/engineering/gate-2/G2-01-config-matrix.md`.

### Bloqueios externos
- BLK-001 Docker offline / Postgres nao revalidado.
- BLK-002/003 Firebase/env nao configurados.
- BLK-004/005/006 RLS, auditoria servidor, Evidence Vault server-side pendentes.
- BLK-007 CI/producao nao verificados.

## 8. Knowledge OS / Obsidian

- Vault alvo verificado: `D:\CWFD\Obsidian\CFWD Obisidian\CulturaLI`.
- Bridge controlado (dry-run/apply, manifesto SHA-256, sem delete/sobrescrita silenciosa) implementado em `scripts/knowledge/Sync-Obsidian.ps1`.
- Docs canonicamente espelhados para `CulturaLI/REPOSITORY-DOCS/`; dashboard `00 - Dashboard/CULTURALI-START.md` criado.
- Git permanece fonte canonica.

## 9. Documentos/prompts novos relevantes

- `prompts/CULTURALI-MASTER-EXECUTION-v6.0.md`
- `prompts/CULTURALI-SECURITY-OPS-MASTER-v1.0.md`
- `docs/decisions/ADR-0015-obsidian-knowledge-bridge.md`
- `docs/engineering/gate-2/G2-01-config-matrix.md`
- `docs/engineering/gate-2/G2-05-rbac-abac-matrix.md`
- `docs/engineering/gate-2/G2-06-tenant-rls-spec.md`
- `docs/integrations/obsidian/*`

## 10. Estado Git

- Working tree: limpo no momento da atualizacao.
- Branch: `main` (local ahead of origin conforme estado local; push nao executado).
- Sem deploy/migracao/auth real executados.

## 11. Fronteira de realidade

### Pode afirmar
- SPA demo + BFF skeleton + policy RBAC/ABAC em codigo com testes passando localmente.
- Fail-closed de ambiente implementado em codigo para staging/production.
- Integracao Obsidian em modo controlado funcionando (dry-run/apply).

### Nao pode afirmar
- Auth real/Firebase configurado.
- Postgres/RLS/tenant ativo.
- Auditoria server-side ativa.
- Evidence Vault server-side ativo.
- CI/staging/producao verificados.
- Conformidade LGPD/seguranca completa.

## 12. Proximos passos (prioridade)

1. **G2-01 externo (humano):** Docker + Postgres + Firebase + env local seguro.
2. **G2-02:** revalidar Postgres/migrations/seeds.
3. **G2-03/04:** Firebase client/admin real no BFF com testes negativos.
4. **G2-05:** mapear rotas BFF->acoes e enforcement completo.
5. **G2-06:** RLS/tenant + testes de isolamento.
6. **G2-07/08:** auditoria servidor + evidence vault real.

**NO EVIDENCE = NO CLAIM.**
