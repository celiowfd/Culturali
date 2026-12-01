// Aplicador determinístico de migrations — P1-A / BASE-01.
// Uso: node --env-file=.env scripts/migrate.mjs
// Nunca imprime credenciais. Nada é aplicado sem DATABASE_URL explícito.
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Pool } = pg;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const migrationsDir = path.join(root, 'migrations');

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL ausente. Use: node --env-file=.env scripts/migrate.mjs');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 1,
});

const client = await pool.connect();

try {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename TEXT PRIMARY KEY,
      sha256 TEXT NOT NULL,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);

  const files = (await readdir(migrationsDir))
    .filter((name) => name.endsWith('.sql'))
    .sort();

  if (files.length === 0) {
    throw new Error('Nenhum arquivo .sql localizado em migrations/.');
  }

  for (const filename of files) {
    const sql = await readFile(path.join(migrationsDir, filename), 'utf8');
    const checksum = createHash('sha256').update(sql).digest('hex');
    const existing = await client.query(
      'SELECT sha256 FROM schema_migrations WHERE filename = $1',
      [filename],
    );

    if (existing.rowCount > 0) {
      if (existing.rows[0].sha256 !== checksum) {
        throw new Error(
          `Checksum divergente para ${filename}. Migration já aplicada não pode ser alterada.`,
        );
      }
      console.log(`[mantida] ${filename}`);
      continue;
    }

    await client.query('BEGIN');
    try {
      await client.query(sql);
      await client.query(
        'INSERT INTO schema_migrations (filename, sha256) VALUES ($1, $2)',
        [filename, checksum],
      );
      await client.query('COMMIT');
      console.log(`[aplicada] ${filename}`);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
  }

  const result = await client.query(
    'SELECT filename, applied_at FROM schema_migrations ORDER BY filename',
  );
  console.log(`[total] ${result.rowCount} migration(s) registrada(s).`);
} finally {
  client.release();
  await pool.end();
}
