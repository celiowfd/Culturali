-- DRAFT ONLY - NAO APLICAR SEM REVISAO (G2-06)
-- Rascunho de RLS/tenant para Culturali. Requer a migration 0004 (organization_id).
-- Exercitado em banco descartavel por server/postgres.integration.test.mjs.
--
-- Antes de aplicar de verdade, o BFF precisa:
--   1. conectar com um usuario membro de culturali_app (nunca o dono das tabelas);
--   2. em cada transacao, definir com set_config(nome, valor, true):
--      app.firebase_uid     - do token verificado, antes de localizar/criar o usuario
--      app.user_id, app.role, app.organization_id - depois de carregar o usuario

BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'culturali_app') THEN
    CREATE ROLE culturali_app NOLOGIN NOSUPERUSER NOBYPASSRLS;
  END IF;
END
$$;

-- Privilegios minimos. RLS filtra linhas, nao colunas: sem o limite por coluna no UPDATE,
-- o usuario poderia trocar o proprio role ou organization_id.
GRANT USAGE ON SCHEMA public TO culturali_app;
GRANT SELECT, INSERT ON app_user, taxonomy, territory, audit_event TO culturali_app;
GRANT SELECT ON taxonomy_term TO culturali_app;
GRANT UPDATE (display_name, email, updated_at, last_login_at) ON app_user TO culturali_app;
GRANT UPDATE (name, status, source, updated_at) ON taxonomy TO culturali_app;
-- audit_event sem UPDATE/DELETE: trilha append-only para a aplicacao.
-- Atribuicao de papel/organizacao fica fora desta role: exige fluxo administrativo proprio.

-- Contexto ausente ou vazio vira NULL, e comparacoes com NULL negam o acesso.
CREATE OR REPLACE FUNCTION app_ctx(key TEXT) RETURNS TEXT
  LANGUAGE sql STABLE
  AS $$ SELECT NULLIF(current_setting('app.' || key, true), '') $$;

-- Espelha taxonomy:write / territory:write de server/authorization.mjs.
CREATE OR REPLACE FUNCTION app_can_write_org(org TEXT) RETURNS BOOLEAN
  LANGUAGE sql STABLE
  AS $$
    SELECT COALESCE(
      CASE
        WHEN app_ctx('role') IN ('ADMIN', 'SUPER_ADMIN')
          THEN app_ctx('organization_id') IS NULL OR org IS NULL OR org = app_ctx('organization_id')
        WHEN app_ctx('role') = 'GESTOR'
          THEN org = app_ctx('organization_id')
      END, false)
  $$;

ALTER TABLE app_user ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_event ENABLE ROW LEVEL SECURITY;
ALTER TABLE taxonomy ENABLE ROW LEVEL SECURITY;
ALTER TABLE taxonomy_term ENABLE ROW LEVEL SECURITY;
ALTER TABLE territory ENABLE ROW LEVEL SECURITY;

-- territory: leitura publica; restringir se houver territorios privados.
DROP POLICY IF EXISTS territory_public_read ON territory;
CREATE POLICY territory_public_read ON territory FOR SELECT USING (true);

DROP POLICY IF EXISTS territory_insert ON territory;
CREATE POLICY territory_insert ON territory FOR INSERT WITH CHECK (app_can_write_org(organization_id));

-- taxonomy: publico ve ativas; quem pode escrever tambem ve rascunhos e arquivadas.
DROP POLICY IF EXISTS taxonomy_read ON taxonomy;
CREATE POLICY taxonomy_read ON taxonomy
  FOR SELECT USING (status = 'ACTIVE' OR app_can_write_org(organization_id));

DROP POLICY IF EXISTS taxonomy_insert ON taxonomy;
CREATE POLICY taxonomy_insert ON taxonomy FOR INSERT WITH CHECK (app_can_write_org(organization_id));

DROP POLICY IF EXISTS taxonomy_update ON taxonomy;
CREATE POLICY taxonomy_update ON taxonomy
  FOR UPDATE USING (app_can_write_org(organization_id)) WITH CHECK (app_can_write_org(organization_id));

DROP POLICY IF EXISTS taxonomy_term_public_read ON taxonomy_term;
CREATE POLICY taxonomy_term_public_read ON taxonomy_term FOR SELECT USING (active = true);

-- app_user: o proprio usuario (inclusive no login, pelo uid verificado), a organizacao do
-- gestor e administradores, limitados a sua organizacao quando tiverem uma.
DROP POLICY IF EXISTS app_user_read ON app_user;
CREATE POLICY app_user_read ON app_user
  FOR SELECT USING (
    firebase_uid = app_ctx('firebase_uid')
    OR id = app_ctx('user_id')
    OR (app_ctx('role') IN ('ADMIN', 'SUPER_ADMIN')
        AND (app_ctx('organization_id') IS NULL OR organization_id IS NULL OR organization_id = app_ctx('organization_id')))
    OR (app_ctx('role') = 'GESTOR' AND organization_id = app_ctx('organization_id'))
  );

-- Cadastro: so a propria identidade, sempre VISITANTE e sem organizacao.
DROP POLICY IF EXISTS app_user_self_insert ON app_user;
CREATE POLICY app_user_self_insert ON app_user
  FOR INSERT WITH CHECK (
    firebase_uid = app_ctx('firebase_uid') AND role = 'VISITANTE' AND organization_id IS NULL
  );

DROP POLICY IF EXISTS app_user_self_update ON app_user;
CREATE POLICY app_user_self_update ON app_user
  FOR UPDATE USING (firebase_uid = app_ctx('firebase_uid') OR id = app_ctx('user_id'))
  WITH CHECK (firebase_uid = app_ctx('firebase_uid') OR id = app_ctx('user_id'));

-- audit_event: so administradores leem; o ator gravado precisa ser o do contexto.
DROP POLICY IF EXISTS audit_admin_read ON audit_event;
CREATE POLICY audit_admin_read ON audit_event
  FOR SELECT USING (
    app_ctx('role') IN ('ADMIN', 'SUPER_ADMIN')
    AND (app_ctx('organization_id') IS NULL OR organization_id = app_ctx('organization_id'))
  );

DROP POLICY IF EXISTS audit_insert_actor ON audit_event;
CREATE POLICY audit_insert_actor ON audit_event FOR INSERT WITH CHECK (actor_id = app_ctx('user_id'));

-- TODO antes de aplicar:
-- - decidir se ADMIN e global ou sempre ligado a uma organizacao (hoje: global quando sem org).
-- - policies para as tabelas de CMS, IA e curadoria (sem GRANT, culturali_app nao as acessa).
-- - BFF definir app.* em toda transacao, com teste de que o pool nao vaza contexto.

ROLLBACK; -- draft safety: nao aplica
