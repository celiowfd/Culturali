# ADR-0014 — Runtime do BFF em Node.js ESM com Express e `pg`

**Data:** 28/11/2026  
**Status:** `EM USO LOCAL — sujeito a revisão no Human Gate 2`  
**Contexto:** o ADR-0007 define autorização executável no BFF, mas não fixava runtime, framework HTTP nem forma de aplicar migrations. O avanço F1/P1-A foi aprovado em 27/11/2026 sem migração de framework frontend.

## Decisão

- O BFF roda em **Node.js 26 ESM**, com **Express 5** e cliente PostgreSQL `pg` parametrizado.
- O frontend permanece React + TypeScript + Vite; **nenhuma migração de framework** é pré-requisito.
- Migrations SQL continuam sendo a fonte de verdade do schema e são aplicadas por `scripts/migrate.mjs`, com registro em `schema_migrations` e verificação de SHA-256.
- Seeds sintéticos ficam em `scripts/seed.mjs`, idempotentes e sem dados pessoais.
- Nenhuma variável `VITE_*` contém segredo; credenciais ficam em `.env` local, fora do Git.

## Consequências

- Positivo: contratos RBAC/ABAC passam a ter decisão executável e auditável fora da SPA.
- Positivo: o mesmo runner reaplica migrations sem duplicar e detecta alteração em arquivo já aplicado.
- Negativo: Firebase Auth permanece `NOT_CONFIGURED` até credenciais reais serem fornecidas; endpoints protegidos respondem `503` em vez de simularem sessão.
- Risco: o working tree ainda não foi commitado; o baseline precisa ser revisado antes de qualquer push.
