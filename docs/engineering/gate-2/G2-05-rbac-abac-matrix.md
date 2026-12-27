# G2-05 — Matriz RBAC/ABAC Server-Side (SPECIFIED / PARTIAL IN CODE)

**Data:** 07/12/2026  
**Status:** SPECIFIED + PARTIAL IMPLEMENTATION (in-repo)  
**Fonte:** `server/authorization.mjs`, `server/authorization.test.mjs`, `contracts/authorization-contracts.ts`, ADR-0007

## Principios
- RBAC/ABAC real e executavel no BFF/servidor (ADR-0007). Frontend guards sao UX apenas.
- Fail-closed: contexto invalido, acao desconhecida ou org diferente => negar.
- Publicacao exige aprovacao humana separada; EDITOR prepara, nao publica sozinho como decisao final.

## Papeis (contrato)
`VISITANTE, AGENTE, GESTOR, CURADOR, EDITOR, ADMIN, SUPER_ADMIN`

## Matriz (estado atual implementado)

| Acao | VISITANTE | AGENTE | GESTOR | CURADOR | EDITOR | ADMIN | SUPER_ADMIN | Condicao ABAC |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `taxonomy:read` / `territory:read` / `event:read` / `project:read` / `publication:read` | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Publico |
| `profile:read` | Deny | Owner/Org | Owner/Org | Owner/Org | Owner/Org | Allow | Allow | ownerId ou organizationId |
| `profile:update` | Deny | Owner | Owner | Owner | Owner | Allow | Allow | ownerId |
| `application:create/update` | Deny | Owner | Owner | Owner | Owner | Allow | Allow | ownerId |
| `taxonomy:write` / `territory:write` | Deny | Deny | Org | Deny | Deny | Allow | Allow | GESTOR + mesma org; registro sem org e global (so ADMIN/SUPER_ADMIN) |
| `curation:decide` | Deny | Deny | Deny | Allow | Deny | Allow | Allow | papel |
| `cms:edit` | Deny | Deny | Deny | Deny | Allow | Allow | Allow | papel |
| `cms:publish` (solicitacao) | Deny | Deny | Deny | Deny | Allow | Allow | Allow | solicitacao != aprovacao humana |
| `audit:read` | Deny | Deny | Deny | Deny | Deny | Allow | Allow | papel |
| `identity:manage` | Deny | Deny | Deny | Deny | Deny | Allow | Allow | papel + org |
| acao desconhecida | Deny | Deny | Deny | Deny | Deny | Allow* | Allow* | *decisao atual: admin allow-all; revisar para fail-closed por allowlist |

## Lacunas (nao implementado/comprovado)
- Mapeamento completo de todas as rotas BFF para acoes/politicas.
- Contexto de identidade real (Firebase token verificado -> usuario interno).
- Tenant enforcement em DB/RLS (G2-06).
- Auditoria server-side de decisoes de acesso negado (G2-07).
- Testes de integracao com token Firebase real (com DB real: `server/postgres.integration.test.mjs`).

## Evidencia
- `server/authorization.mjs` (policy code)
- `server/authorization.test.mjs` (11 testes)
- `cmd /c npm test -- --reporter=dot` => 117/117 passed (07/12/2026)
