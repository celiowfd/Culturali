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

/** Cria o store sobre o pool. `transaction` entrega o mesmo contrato preso a uma única conexão. */
export function createPgStore(pool) {
  return {
    ...createQueries(pool),
    async transaction(work) {
      const client = await pool.connect();
      let broken;
      try {
        await client.query('BEGIN');
        const result = await work(createQueries(client));
        await client.query('COMMIT');
        return result;
      } catch (error) {
        try {
          await client.query('ROLLBACK');
        } catch (rollbackError) {
          broken = rollbackError; // conexão em estado desconhecido não volta ao pool
        }
        throw error;
      } finally {
        client.release(broken);
      }
    },
  };
}

function createQueries(db) {
  return {
    async health() {
      await db.query('SELECT 1');
      return true;
    },

    async findUserByFirebaseUid(firebaseUid) {
      const result = await db.query('SELECT * FROM app_user WHERE firebase_uid = $1', [firebaseUid]);
      return toUser(result.rows[0]);
    },

    async upsertUser({ firebaseUid, displayName, email = null, role = 'VISITANTE' }) {
      const result = await db.query(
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
      const result = await db.query(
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
      const result = await db.query(
        `SELECT id, name, uf, source, verified_at, geometry_public,
                CASE WHEN $1 THEN geometry_json ELSE NULL END AS geometry_json
         FROM territory
         ORDER BY name`,
        [includeGeometry],
      );
      return result.rows;
    },

    /** Bloqueia a linha até o fim da transação: a autorização vale para o estado gravado. */
    async findTaxonomyBySlugForUpdate(slug) {
      const result = await db.query(
        'SELECT id, slug, name, version, status, source, organization_id FROM taxonomy WHERE slug = $1 FOR UPDATE',
        [slug],
      );
      return result.rows[0] ?? null;
    },

    // INSERT simples: se outra requisição criar o mesmo slug antes, o UNIQUE gera conflito
    // em vez de sobrescrever um registro que não passou pela autorização.
    async insertTaxonomy({ slug, name, status = 'DRAFT', source = 'manual', organizationId = null }) {
      const result = await db.query(
        `INSERT INTO taxonomy (id, slug, name, status, source, organization_id)
         VALUES ($1,$2,$3,$4,$5,$6)
         RETURNING id, slug, name, version, status, source, organization_id, created_at, updated_at`,
        [randomUUID(), slug, name, status, source, organizationId],
      );
      return result.rows[0];
    },

    async updateTaxonomy({ id, name, status, source = 'manual' }) {
      const result = await db.query(
        `UPDATE taxonomy
            SET name = $2, status = $3, source = $4, updated_at = now()
          WHERE id = $1
          RETURNING id, slug, name, version, status, source, organization_id, created_at, updated_at`,
        [id, name, status, source],
      );
      return result.rows[0];
    },

    async insertTerritory({ ibgeCode = null, name, uf = null, source = 'manual', organizationId = null }) {
      const result = await db.query(
        `INSERT INTO territory (id, ibge_code, name, uf, source, organization_id)
         VALUES ($1,$2,$3,$4,$5,$6)
         RETURNING id, ibge_code, name, uf, source, organization_id, verified_at, geometry_public, created_at, updated_at`,
        [randomUUID(), ibgeCode, name, uf, source, organizationId],
      );
      return result.rows[0];
    },

    async appendAudit(event) {
      const toJson = (value) => (value == null ? null : JSON.stringify(value));
      await db.query(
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
