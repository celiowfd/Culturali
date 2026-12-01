-- Culturali Studio — núcleo CMS (ADR-0005, ADR-0008)
-- ESTADO: NÃO APLICADO. Aguarda Docker ativo, .env local e aprovação humana explícita.
-- O conteúdo JSON é validado por src/modules/cms/schemas.ts antes de qualquer gravação.

CREATE TABLE IF NOT EXISTS cms_template (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  content_schema_version INTEGER NOT NULL DEFAULT 1,
  layout_json JSONB NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('DRAFT', 'ACTIVE', 'ARCHIVED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cms_page (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('DRAFT', 'REVIEW', 'APPROVED', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED')),
  template_id TEXT REFERENCES cms_template(id),
  content_schema_version INTEGER NOT NULL DEFAULT 1,
  blocks_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  seo_json JSONB NOT NULL,
  created_by TEXT NOT NULL,
  updated_by TEXT NOT NULL,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cms_page_revision (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL REFERENCES cms_page(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  content_schema_version INTEGER NOT NULL,
  content_json JSONB NOT NULL,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (page_id, version)
);

CREATE TABLE IF NOT EXISTS cms_media (
  id TEXT PRIMARY KEY,
  asset_reference TEXT NOT NULL,
  title TEXT NOT NULL,
  alt_text TEXT NOT NULL,
  rights TEXT NOT NULL,
  visibility TEXT NOT NULL CHECK (visibility IN ('public', 'authorized', 'private')),
  mime_type TEXT,
  size_bytes BIGINT CHECK (size_bytes IS NULL OR size_bytes >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cms_publication (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL REFERENCES cms_page(id) ON DELETE CASCADE,
  revision_id TEXT NOT NULL REFERENCES cms_page_revision(id),
  state TEXT NOT NULL CHECK (state IN ('DRAFT', 'PENDING_REVIEW', 'APPROVED', 'SCHEDULED', 'PUBLISHED', 'UNPUBLISHED', 'ARCHIVED')),
  approved_by TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_event (
  id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL,
  action TEXT NOT NULL,
  target_id TEXT NOT NULL,
  target_version INTEGER,
  reason TEXT,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  redacted BOOLEAN NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS idx_cms_page_status ON cms_page(status);
CREATE INDEX IF NOT EXISTS idx_cms_revision_page ON cms_page_revision(page_id, version DESC);
CREATE INDEX IF NOT EXISTS idx_cms_publication_page ON cms_publication(page_id, state);
CREATE INDEX IF NOT EXISTS idx_audit_target ON audit_event(target_id, occurred_at DESC);
