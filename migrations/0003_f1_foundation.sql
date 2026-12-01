-- Fundação F1 / P1-A — identidade interna, taxonomias e territórios (ADR-0007).
-- Nenhuma linha é gravada por esta migration; apenas estrutura. Seeds sintéticos ficam em scripts/seed.mjs.

CREATE TABLE IF NOT EXISTS territory (
  id TEXT PRIMARY KEY,
  ibge_code TEXT UNIQUE,
  name TEXT NOT NULL,
  uf CHAR(2),
  source TEXT NOT NULL DEFAULT 'synthetic',
  verified_at TIMESTAMPTZ,
  geometry_json JSONB,
  geometry_public BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS taxonomy (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL CHECK (status IN ('DRAFT', 'ACTIVE', 'ARCHIVED')),
  source TEXT NOT NULL DEFAULT 'synthetic',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS taxonomy_term (
  id TEXT PRIMARY KEY,
  taxonomy_id TEXT NOT NULL REFERENCES taxonomy(id) ON DELETE CASCADE,
  parent_id TEXT REFERENCES taxonomy_term(id),
  slug TEXT NOT NULL,
  label TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (taxonomy_id, slug)
);

CREATE TABLE IF NOT EXISTS app_user (
  id TEXT PRIMARY KEY,
  firebase_uid TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  email TEXT,
  role TEXT NOT NULL DEFAULT 'VISITANTE' CHECK (role IN ('VISITANTE', 'AGENTE', 'GESTOR', 'CURADOR', 'EDITOR', 'ADMIN', 'SUPER_ADMIN')),
  organization_id TEXT,
  territory_id TEXT REFERENCES territory(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login_at TIMESTAMPTZ
);

-- A trilha de auditoria precisa de actor, antes/depois e correlação de requisição.
ALTER TABLE audit_event ADD COLUMN IF NOT EXISTS actor_role TEXT;
ALTER TABLE audit_event ADD COLUMN IF NOT EXISTS organization_id TEXT;
ALTER TABLE audit_event ADD COLUMN IF NOT EXISTS trace_id TEXT;
ALTER TABLE audit_event ADD COLUMN IF NOT EXISTS before_json JSONB;
ALTER TABLE audit_event ADD COLUMN IF NOT EXISTS after_json JSONB;

CREATE INDEX IF NOT EXISTS idx_taxonomy_term_taxonomy ON taxonomy_term(taxonomy_id, active, label);
CREATE INDEX IF NOT EXISTS idx_territory_uf ON territory(uf, name);
CREATE INDEX IF NOT EXISTS idx_app_user_org ON app_user(organization_id);
CREATE INDEX IF NOT EXISTS idx_audit_trace ON audit_event(trace_id, occurred_at DESC);
