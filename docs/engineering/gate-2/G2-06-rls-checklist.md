# G2-06 — Checklist RLS/Tenant (DRAFT)

**Status:** DRAFT (nao aplicado)  
**Draft SQL:** `docs/engineering/gate-2/G2-06-rls-draft.sql`

## Pre-flight (obrigatorio antes de aplicar)
- [ ] Docker/Postgres live e revalidado (G2-02).
- [ ] Backup/snapshot do banco local/dev.
- [ ] Schema real conferido contra draft.
- [ ] Role de app sem superuser/bypassrls criada.
- [ ] BFF define `app.firebase_uid` (token verificado, antes de carregar o usuario), `app.user_id`, `app.role`, `app.organization_id` por transacao (`SET LOCAL`/`set_config(..., true)`).
- [ ] Pool testado para nao vazar contexto entre requests.

## Aplicacao controlada
- [ ] Aplicar migration/policies em ambiente dev.
- [ ] Validar leitura publica (taxonomy/territory) anon/public.
- [ ] Validar self-read app_user.
- [ ] Validar deny cross-org (org A nao le org B).
- [ ] Validar deny role (VISITANTE nao le audit).
- [ ] Validar insert audit exige contexto.
- [ ] Registrar evidencia SQL + testes.

> O rascunho e exercitado em banco descartavel por `server/postgres.integration.test.mjs`. Isso nao substitui os itens acima no ambiente real.

## Pos
- [ ] Atualizar BLOCKERS/EXECUTION-STATE/EVIDENCE-INDEX.
- [ ] Marcar G2-06 somente com evidencia.
