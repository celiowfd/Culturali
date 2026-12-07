// Acesso a PostgreSQL do BFF — F1 / P1-A.
// Toda consulta é parametrizada. Nenhuma credencial é lida ou devolvida aqui.
import { randomUUID } from 'node:crypto';

function toUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    firebaseUid: row.firebase_uid,
    displayName: row.display_name,
    email: row.email,
    role: row.role,
    organizationId: row.organization_id,
    territoryId: row.territory_id,
  };
}

export function createPgStore(pool) {
  return {
    async health() {
      await pool.query('SELECT 1');
      return true;
    },

    async findUserByFirebaseUid(firebaseUid) {
      const result = await pool.query('SELECT * FROM app_user WHERE firebase_uid = $1', [firebaseUid]);
      return toUser(result.rows[0]);
    },

    async upsertUser({ firebaseUid, displayName, email = null, role = 'VISITANTE' }) {
      const result = await pool.query(
        `INSERT INTO app_user (id, firebase_uid, display_name, email, role)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (firebase_uid) DO UPDATE
           SET display_name = EXCLUDED.display_name,
               email = EXCLUDED.email,
               updated_at = now()
         RETURNING *`,
        [randomUUID(), firebaseUid, displayName, email, role],
      );
      return toUser(result.rows[0]);
    },

    async listTaxonomies() {
      const result = await pool.query(
        `SELECT t.id, t.slug, t.name, t.version, t.status,
                COALESCE(
                  json_agg(json_build_object('id', tt.id, 'slug', tt.slug, 'label', tt.label)
                           ORDER BY tt.label) FILTER (WHERE tt.id IS NOT NULL),
                  '[]'::json
                ) AS terms
         FROM taxonomy t
         LEFT JOIN taxonomy_term tt ON tt.taxonomy_id = t.id AND tt.active = true
         WHERE t.status = 'ACTIVE'
         GROUP BY t.id
         ORDER BY t.name`,
      );
      return result.rows;
    },

    async listTerritories({ includeGeometry = false } = {}) {
      const result = await pool.query(
        `SELECT id, name, uf, source, verified_at, geometry_public,
                CASE WHEN $1 THEN geometry_json ELSE NULL END AS geometry_json
         FROM territory
         ORDER BY name`,
        [includeGeometry],
      );
      return result.rows;
    },

    async upsertTaxonomy({ id = randomUUID(), slug, name, version = 1, status = 'DRAFT', source = 'manual' }) {
      const result = await pool.query(
        `INSERT INTO taxonomy (id, slug, name, version, status, source)
         VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT (slug) DO UPDATE
           SET name = EXCLUDED.name,
               version = EXCLUDED.version,
               status = EXCLUDED.status,
               source = EXCLUDED.source,
               updated_at = now()
         RETURNING id, slug, name, version, status, source, created_at, updated_at`,
        [id, slug, name, version, status, source],
      );
      return result.rows[0];
    },

    async upsertTerritory({ id = randomUUID(), ibgeCode = null, name, uf = null, source = 'manual', verifiedAt = null, geometryJson = null, geometryPublic = false }) {
      const result = await pool.query(
        `INSERT INTO territory (id, ibge_code, name, uf, source, verified_at, geometry_json, geometry_public)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT (id) DO UPDATE
           SET ibge_code = EXCLUDED.ibge_code,
               name = EXCLUDED.name,
               uf = EXCLUDED.uf,
               source = EXCLUDED.source,
               verified_at = EXCLUDED.verified_at,
               geometry_json = EXCLUDED.geometry_json,
               geometry_public = EXCLUDED.geometry_public,
               updated_at = now()
         RETURNING id, ibge_code, name, uf, source, verified_at, geometry_public, created_at, updated_at`,
        [id, ibgeCode, name, uf, source, verifiedAt, geometryJson, geometryPublic],
      );
      return result.rows[0];
    },

    async appendAudit(event) {
      const toJson = (value) => (value == null ? null : JSON.stringify(value));
      await pool.query(
        `INSERT INTO audit_event
           (id, actor_id, actor_role, action, target_id, target_version, reason,
            occurred_at, redacted, organization_id, trace_id, before_json, after_json)
         VALUES ($1,$2,$3,$4,$5,$6,$7, now(), $8,$9,$10,$11,$12)`,
        [
          randomUUID(),
          event.actorId,
          event.actorRole ?? null,
          event.action,
          event.targetId,
          event.targetVersion ?? null,
          event.reason ?? null,
          event.redacted ?? false,
          event.organizationId ?? null,
          event.traceId ?? null,
          toJson(event.before),
          toJson(event.after),
        ],
      );
    },
  };
}
