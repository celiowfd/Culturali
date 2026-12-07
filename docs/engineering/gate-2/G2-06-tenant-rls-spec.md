# G2-06 — Tenant / RLS (SPECIFIED, NOT IMPLEMENTED)

**Data:** 07/12/2026  
**Status:** SPECIFIED (no runtime evidence)  
**Bloqueios:** BLK-001/002/003/004

## Objetivo
Garantir isolamento multi-tenant/organizacional no PostgreSQL com RLS, sem confiar no frontend.

## Modelo alvo (minimo)
- Tabelas com escopo organizacional devem carregar `organization_id` (ou relacao equivalente) quando aplicavel.
- Contexto de requisicao deve definir tenant/actor de forma segura na transacao (ex.: `SET LOCAL`/claims de sessao), sem vazamento entre conexoes pooled.
- Policies RLS:
  - `SELECT`: somente mesma organizacao ou registros publicos conforme politica.
  - `INSERT/UPDATE/DELETE`: mesma organizacao + papel/autorizacao.
  - `SUPER_ADMIN`/admin global: somente se explicitamente modelado e auditado.
- Runtime DB role sem bypass indevido (nao usar role superuser para app).

## Pre-requisitos
- G2-02 Postgres live revalidado.
- G2-04 identidade interna/Firebase admin resolvida.
- G2-05 matriz RBAC/ABAC consolidada por acao/recurso.

## Criterios de aceite (futuros)
- Teste negativo: usuario org A nao le/escreve recurso org B.
- Teste de pooling: contexto nao vaza entre requests.
- Migration/versionamento das policies.
- Evidencia SQL/logs de teste.

## Estado atual
- Nenhuma policy RLS comprovada.
- Nenhum teste de isolamento executado.
