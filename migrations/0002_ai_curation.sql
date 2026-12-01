-- Chiquitinho / Curation Hub — AI-01 e CUR-01 (ADR-0006, ADR-0007, ADR-0008)
-- ESTADO: NÃO APLICADO. Nenhuma linha é gravada por IA sem modelo conectado e BFF autorizado.
-- Políticas RLS/tenant devem ser criadas quando o BFF existir (ADR-0007).

CREATE TABLE IF NOT EXISTS ai_conversation (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  organization_id TEXT,
  agent_id TEXT NOT NULL DEFAULT 'chiquitinho',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_message (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES ai_conversation(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  text TEXT NOT NULL,
  demo BOOLEAN NOT NULL DEFAULT true,
  sources_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_run (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES ai_conversation(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  agent_id TEXT NOT NULL DEFAULT 'chiquitinho',
  model_identifier TEXT,
  prompt_version TEXT,
  status TEXT NOT NULL CHECK (status IN ('not_started', 'running', 'completed', 'failed')),
  risk_level TEXT NOT NULL CHECK (risk_level IN ('low', 'medium', 'high')),
  error_code TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS ai_tool_execution (
  id TEXT PRIMARY KEY,
  run_id TEXT NOT NULL REFERENCES ai_run(id) ON DELETE CASCADE,
  tool_name TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('read', 'analysis', 'write')),
  allowed BOOLEAN NOT NULL,
  reason TEXT,
  executed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS curation_case (
  id TEXT PRIMARY KEY,
  subject_type TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  subject_version INTEGER NOT NULL DEFAULT 1,
  submitted_by TEXT NOT NULL,
  assigned_to TEXT,
  state TEXT NOT NULL CHECK (state IN ('DRAFT', 'SUBMITTED', 'PROCESSING', 'UNDER_REVIEW', 'NEEDS_FIXES', 'APPROVED', 'REJECTED', 'PUBLISHED', 'ARCHIVED')),
  priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS curation_review (
  id TEXT PRIMARY KEY,
  case_id TEXT NOT NULL REFERENCES curation_case(id) ON DELETE CASCADE,
  reviewer_id TEXT NOT NULL,
  checklist_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ai_preliminary_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS curation_decision (
  id TEXT PRIMARY KEY,
  case_id TEXT NOT NULL REFERENCES curation_case(id) ON DELETE CASCADE,
  reviewer_id TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('NECESSITA_AJUSTES', 'REJEITADO', 'APROVADO')),
  reason TEXT NOT NULL,
  policy_version TEXT NOT NULL,
  evidence_snapshot_reference TEXT,
  previous_state TEXT NOT NULL,
  new_state TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS curation_evidence_link (
  id TEXT PRIMARY KEY,
  case_id TEXT NOT NULL REFERENCES curation_case(id) ON DELETE CASCADE,
  evidence_id TEXT NOT NULL,
  consent_given BOOLEAN NOT NULL DEFAULT false,
  rights_assigned BOOLEAN NOT NULL DEFAULT false,
  public_authorization BOOLEAN NOT NULL DEFAULT false,
  linked_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS publication_request (
  id TEXT PRIMARY KEY,
  case_id TEXT REFERENCES curation_case(id),
  requested_by TEXT NOT NULL,
  approved_by TEXT,
  state TEXT NOT NULL CHECK (state IN ('PENDING', 'APPROVED', 'REJECTED', 'PUBLISHED', 'CANCELLED')),
  scheduled_for TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_curation_case_state ON curation_case(state, priority);
CREATE INDEX IF NOT EXISTS idx_curation_decision_case ON curation_decision(case_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_run_user ON ai_run(user_id, started_at DESC);
