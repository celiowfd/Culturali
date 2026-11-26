# ADR-0003 — Persistência em PostgreSQL (container local dev)

**Status:** Aprovado (Human Gate 1)
**Data:** 2026-11-26
**Contexto:** Culturali / Palco & Fomento

## Contexto

P1-A (Prompt Master v6.0 §8) exige PostgreSQL real, schema, migrations, seeds, persistência, BFF, autorização, testes de integração e Reality Boundary.

## Decisão

- Banco de dados relacional principal: **PostgreSQL 16**.
- Ambiente de desenvolvimento: container Docker `culturali-postgres` (porta 5432), volume `culturali_pgdata`.
- Credenciais de dev: usuário `culturali`, senha `culturali_dev_pass`, db `culturali` (NÃO são credenciais de produção; não commitar; usar `.env`).
- ORM/query builder: a definir (Prisma ou Drizzle) via ADR separado quando o backend for bootstrapado.
- Migrations versionadas; seeds sintéticos idempotentes.
- pgvector apenas quando houver necessidade real de embeddings/RAG.

## Consequências

- Positivas: PostgreSQL real ativo e verificado; volume persistente; portabilidade via Docker.
- Negativas: Docker daemon deve estar ativo; credenciais de dev não seguras para produção (documentado).

## Verificação

`docker exec culturali-postgres psql -U culturali -d culturali -c "SELECT version();"` → PostgreSQL 16.16. Reality Boundary: ACTIVE (dev).

## Evidência

- Prompt Master v6.0 §8.
- Architecture Master v4.0 §26.