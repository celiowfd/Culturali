-- DRAFT ONLY - DO NOT APPLY WITHOUT REVIEW/EVIDENCE (G2-06)
-- Objetivo: rascunho inicial de RLS/tenant para Culturali.
-- Pre-requisitos: G2-02 Postgres live, G2-04 identidade interna, G2-05 enforcement por rota.
-- Nao aplicar automaticamente. Revisar nomes de tabelas/colunas contra schema real.

BEGIN;

-- Role de aplicacao (sem superuser/bypassrls). Ajustar conforme ambiente.
-- CREATE ROLE culturali_app NOLOGIN;
-- GRANT USAGE ON SCHEMA public TO culturali_app;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO culturali_app;

-- Contexto por transacao (setado pelo BFF apos autenticar usuario)
-- SELECT set_config('app.user_id', $1, true);
-- SELECT set_config('app.role', $2, true);
-- SELECT set_config('app.organization_id', $3, true);

ALTER TABLE app_user ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_event ENABLE ROW LEVEL SECURITY;
ALTER TABLE taxonomy ENABLE ROW LEVEL SECURITY;
ALTER TABLE taxonomy_term ENABLE ROW LEVEL SECURITY;
ALTER TABLE territory ENABLE ROW LEVEL SECURITY;

-- Leitura publica de taxonomias/territorios (somente registros ativos/publicaveis conforme modelo)
DROP POLICY IF EXISTS territory_public_read ON territory;
CREATE POLICY territory_public_read ON territory
  FOR SELECT USING (true); -- restringir depois se houver territorios privados

DROP POLICY IF EXISTS taxonomy_public_read ON taxonomy;
CREATE POLICY taxonomy_public_read ON taxonomy
  FOR SELECT USING (status = 'ACTIVE');

DROP POLICY IF EXISTS taxonomy_term_public_read ON taxonomy_term;
CREATE POLICY taxonomy_term_public_read ON taxonomy_term
  FOR SELECT USING (active = true);

-- app_user: usuario ve a si mesmo; admin/super_admin ve todos; gestor ve mesma org
DROP POLICY IF EXISTS app_user_self_read ON app_user;
CREATE POLICY app_user_self_read ON app_user
  FOR SELECT USING (
    id = current_setting('app.user_id', true)
    OR current_setting('app.role', true) IN ('ADMIN','SUPER_ADMIN')
    OR (
      current_setting('app.role', true) = 'GESTOR'
      AND organization_id IS NOT NULL
      AND organization_id = current_setting('app.organization_id', true)
    )
  );

DROP POLICY IF EXISTS app_user_self_update ON app_user;
CREATE POLICY app_user_self_update ON app_user
  FOR UPDATE USING (id = current_setting('app.user_id', true))
  WITH CHECK (id = current_setting('app.user_id', true));

-- audit_event: somente admin/super_admin le; insert apenas via backend role/contexto controlado
DROP POLICY IF EXISTS audit_admin_read ON audit_event;
CREATE POLICY audit_admin_read ON audit_event
  FOR SELECT USING (current_setting('app.role', true) IN ('ADMIN','SUPER_ADMIN'));

DROP POLICY IF EXISTS audit_insert_backend ON audit_event;
CREATE POLICY audit_insert_backend ON audit_event
  FOR INSERT WITH CHECK (current_setting('app.user_id', true) IS NOT NULL AND current_setting('app.user_id', true) <> '');

-- TODO antes de aplicar:
-- - validar nomes/colunas reais no schema.
-- - decidir se ADMIN e global ou por organization_id.
-- - adicionar policies para tabelas futuras (project/event/application/evidence etc).
-- - garantir que BFF seta app.* em toda transacao.
-- - criar testes negativos (org A nao le org B, pool sem vazamento).
-- - revisar bypass para migrations/admin jobs.

ROLLBACK; -- draft safety: nao aplica
