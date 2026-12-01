// Seeds sintéticos e idempotentes — F1 / P1-A.
// Uso: node --env-file=.env scripts/seed.mjs
// Nenhum dado pessoal, nenhuma credencial e nenhum dado público autorizado é gravado aqui.
import pg from 'pg';

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL ausente. Use: node --env-file=.env scripts/seed.mjs');
  process.exit(1);
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
const client = await pool.connect();

try {
  await client.query('BEGIN');

  await client.query(
    `INSERT INTO territory (id, ibge_code, name, uf, source, geometry_json, geometry_public)
     VALUES ($1, NULL, $2, $3, 'synthetic', NULL, false)
     ON CONFLICT (id) DO NOTHING`,
    ['territorio-oliveira-sintetico', 'Oliveira/MG (sintético)', 'MG'],
  );

  await client.query(
    `INSERT INTO taxonomy (id, slug, name, version, status, source)
     VALUES ($1, $2, $3, 1, 'ACTIVE', 'synthetic')
     ON CONFLICT (id) DO NOTHING`,
    ['taxonomia-areas-culturais', 'areas-culturais', 'Áreas culturais (sintético)'],
  );

  const terms = [
    ['term-musica', 'musica', 'Música'],
    ['term-teatro', 'teatro', 'Teatro'],
    ['term-oficina', 'oficina', 'Oficina'],
    ['term-artes-cenicas', 'artes-cenicas', 'Artes cênicas'],
    ['term-cultura-tradicional', 'cultura-tradicional', 'Cultura tradicional'],
  ];

  for (const [id, slug, label] of terms) {
    await client.query(
      `INSERT INTO taxonomy_term (id, taxonomy_id, slug, label)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (id) DO NOTHING`,
      [id, 'taxonomia-areas-culturais', slug, label],
    );
  }

  await client.query('COMMIT');
  const check = await client.query(
    'SELECT (SELECT count(*) FROM territory) AS territories, (SELECT count(*) FROM taxonomy_term) AS terms',
  );
  const row = check.rows[0];
  console.log(`[seeds] territórios=${row.territories} termos=${row.terms} (sintéticos)`);
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
  await pool.end();
}
