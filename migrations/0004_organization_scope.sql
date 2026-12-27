-- Escopo organizacional de taxonomias e territórios (G2-05).
-- organization_id NULL = registro global: gestores de organização não podem alterá-lo.
-- Registros existentes permanecem globais.

ALTER TABLE taxonomy ADD COLUMN IF NOT EXISTS organization_id TEXT;
ALTER TABLE territory ADD COLUMN IF NOT EXISTS organization_id TEXT;

CREATE INDEX IF NOT EXISTS idx_taxonomy_org ON taxonomy(organization_id);
CREATE INDEX IF NOT EXISTS idx_territory_org ON territory(organization_id);

-- Territórios com código IBGE já são únicos por ibge_code. Sem o código, a mesma
-- organização não pode repetir nome + UF. Se já houver duplicatas, esta migration
-- falha por inteiro (transação) e elas precisam ser resolvidas antes.
CREATE UNIQUE INDEX IF NOT EXISTS uq_territory_org_name_uf_sem_ibge
  ON territory (COALESCE(organization_id, ''), lower(name), COALESCE(uf, ''))
  WHERE ibge_code IS NULL;
