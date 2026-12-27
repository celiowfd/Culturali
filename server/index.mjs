// Processo do BFF — F1 / P1-A.
// Uso: node --env-file=.env server/index.mjs
import pg from 'pg';
import { createApp } from './app.mjs';
import { createAudit } from './audit.mjs';
import { createFirebaseVerifier } from './auth.mjs';
import { createPgStore } from './store.mjs';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL ausente. Use: node --env-file=.env server/index.mjs');
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
// Sem este handler, a queda de uma conexão ociosa (ex.: reinício do banco) derruba o processo.
pool.on('error', (error) => console.error('[bff] conexão ociosa perdida:', error.message));
const store = createPgStore(pool);
const audit = createAudit(store);
const auth = createFirebaseVerifier({
  projectId: process.env.FIREBASE_PROJECT_ID,
  serviceAccountJson: process.env.FIREBASE_SERVICE_ACCOUNT_JSON,
});
const app = createApp({ store, audit, auth });
const port = Number(process.env.PORT ?? 3001);

const server = app.listen(port, () => {
  console.log(`[bff] porta=${port} auth=${auth.status}`);
});

function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
