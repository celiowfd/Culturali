// Integração do BFF com PostgreSQL real. Cria um banco descartável e aplica as migrations.
// Uso: TEST_DATABASE_URL=postgresql://... npm test (o usuário precisa poder criar bancos e roles).
import { execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import pg from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from './app.mjs';
import { createAudit } from './audit.mjs';
import { createPgStore } from './store.mjs';

const adminUrl = process.env.TEST_DATABASE_URL;
if (process.env.CI && !adminUrl) throw new Error('TEST_DATABASE_URL é obrigatória no CI.');

const pathOf = (relative) => fileURLToPath(new URL(relative, import.meta.url));

describe.skipIf(!adminUrl)('BFF com PostgreSQL real', () => {
  const database = `culturali_test_${randomBytes(6).toString('hex')}`;
  let admin;
  let pool;
  let server;
  let baseUrl;
  let auditDown;

  beforeAll(async () => {
    admin = new pg.Client({ connectionString: adminUrl });
    await admin.connect();
    await admin.query(`CREATE DATABASE ${database}`);

    const url = new URL(adminUrl);
    url.pathname = `/${database}`;
    await promisify(execFile)(process.execPath, [pathOf('../scripts/migrate.mjs')], {
      env: { ...process.env, DATABASE_URL: url.href },
    });

    pool = new pg.Pool({ connectionString: url.href, max: 5 });
    pool.on('error', () => {}); // DROP DATABASE ... FORCE pode encerrar conexões ainda fechando
    const store = createPgStore(pool);
    const audit = createAudit(store);
    const app = createApp({
      store,
      // O token de teste é o próprio uid; a verificação real do Firebase não é coberta aqui.
      auth: { status: 'CONFIGURED', verifyIdToken: async (uid) => ({ uid, name: uid, email: `${uid}@example.invalid` }) },
      audit: {
        record: (...args) => (auditDown ? Promise.reject(new Error('auditoria indisponível')) : audit.record(...args)),
      },
    });
    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  }, 60_000);

  afterAll(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    await pool?.end();
    await admin?.query(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`);
    await admin?.end();
  });

  beforeEach(async () => {
    auditDown = false;
    await pool.query('TRUNCATE app_user, taxonomy, territory, audit_event CASCADE');
    await pool.query(`
      INSERT INTO app_user (id, firebase_uid, display_name, role, organization_id) VALUES
        ('id-visitante', 'visitante', 'Visitante', 'VISITANTE', NULL),
        ('id-gestor-a', 'gestor-a', 'Gestor A', 'GESTOR', 'org-a'),
        ('id-gestor-b', 'gestor-b', 'Gestor B', 'GESTOR', 'org-b'),
        ('id-super', 'super', 'Super', 'SUPER_ADMIN', NULL)`);
    await pool.query("INSERT INTO taxonomy (id, slug, name, status) VALUES ('tax-global', 'areas', 'Áreas', 'ACTIVE')");
  });

  async function post(path, uid, body) {
    const response = await fetch(`${baseUrl}/api/v1/${path}`, {
      method: 'POST',
      headers: { authorization: `Bearer ${uid}`, 'content-type': 'application/json' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });
    return { status: response.status, body: await response.json() };
  }

  const rows = async (sql, params) => (await pool.query(sql, params)).rows;

  describe('isolamento entre organizações', () => {
    it('impede gestor de alterar taxonomia global e registra a negativa', async () => {
      const result = await post('taxonomies', 'gestor-a', { slug: 'areas', name: 'X', status: 'ARCHIVED' });
      expect(result.status).toBe(403);
      expect(await rows('SELECT name, status FROM taxonomy')).toEqual([{ name: 'Áreas', status: 'ACTIVE' }]);
      expect(await rows('SELECT action, actor_id FROM audit_event')).toEqual([
        { action: 'TAXONOMY_WRITE_DENIED', actor_id: 'id-gestor-a' },
      ]);
    });

    it('impede gestor de alterar taxonomia de outra organização', async () => {
      expect((await post('taxonomies', 'gestor-a', { slug: 'dancas', name: 'Danças' })).status).toBe(201);
      expect((await post('taxonomies', 'gestor-b', { slug: 'dancas', name: 'Invasão' })).status).toBe(403);
      expect(await rows("SELECT name, organization_id FROM taxonomy WHERE slug = 'dancas'")).toEqual([
        { name: 'Danças', organization_id: 'org-a' },
      ]);
    });

    it('permite ao gestor atualizar a própria taxonomia sem perder o status', async () => {
      await post('taxonomies', 'gestor-a', { slug: 'dancas', name: 'Danças', status: 'ACTIVE' });
      const result = await post('taxonomies', 'gestor-a', { slug: 'dancas', name: 'Danças populares' });
      expect(result.status).toBe(200);
      expect(result.body.item).toMatchObject({ name: 'Danças populares', status: 'ACTIVE' });
      const [event] = await rows("SELECT before_json, after_json FROM audit_event WHERE before_json IS NOT NULL");
      expect(event).toMatchObject({ before_json: { name: 'Danças' }, after_json: { name: 'Danças populares' } });
    });

    it('permite ao SUPER_ADMIN alterar taxonomia global', async () => {
      const result = await post('taxonomies', 'super', { slug: 'areas', name: 'Áreas culturais' });
      expect(result.status).toBe(200);
      expect(result.body.item.organization_id).toBeNull();
    });

    it('criações simultâneas do mesmo slug não se sobrescrevem', async () => {
      const results = await Promise.all(
        ['gestor-a', 'gestor-b'].map((uid) => post('taxonomies', uid, { slug: 'corrida', name: uid })),
      );
      const winner = results.findIndex((result) => result.status === 201);
      expect([403, 409]).toContain(results[1 - winner].status);
      expect(await rows("SELECT name FROM taxonomy WHERE slug = 'corrida'")).toEqual([
        { name: ['gestor-a', 'gestor-b'][winner] },
      ]);
    });
  });

  it('não grava nada quando a auditoria falha', async () => {
    auditDown = true;
    expect((await post('taxonomies', 'super', { slug: 'nova', name: 'Nova' })).status).toBe(500);
    expect((await post('taxonomies', 'super', { slug: 'areas', name: 'Alterada' })).status).toBe(500);
    expect((await post('territories', 'super', { name: 'Oliveira', uf: 'MG' })).status).toBe(500);
    expect((await post('auth/session-context', 'novo-uid', {})).status).toBe(500);
    expect(await rows('SELECT name FROM taxonomy')).toEqual([{ name: 'Áreas' }]);
    expect(await rows('SELECT 1 FROM territory')).toEqual([]);
    expect(await rows("SELECT 1 FROM app_user WHERE firebase_uid = 'novo-uid'")).toEqual([]);
  });

  it('login repetido preserva o papel atribuído no banco', async () => {
    const created = await post('auth/session-context', 'novo-uid', {});
    expect(created.body).toMatchObject({
      context: { role: 'VISITANTE' },
      profile: { displayName: 'novo-uid', email: 'novo-uid@example.invalid' },
    });
    expect((await post('auth/session-context', 'gestor-a', {})).body.context.role).toBe('GESTOR');
  });

  describe('erros do cliente', () => {
    it('responde 409 para território repetido, com e sem código IBGE', async () => {
      const comIbge = { name: 'Oliveira', uf: 'MG', ibgeCode: '3145604' };
      expect((await post('territories', 'gestor-a', comIbge)).status).toBe(201);
      expect(await post('territories', 'gestor-a', comIbge)).toMatchObject({
        status: 409, body: { error: { code: 'CONFLICT' } },
      });
      expect((await post('territories', 'gestor-a', { name: 'Centro', uf: 'MG' })).status).toBe(201);
      expect((await post('territories', 'gestor-a', { name: 'CENTRO', uf: 'mg' })).status).toBe(409);
      expect((await post('territories', 'gestor-b', { name: 'Centro', uf: 'MG' })).status).toBe(201);
    });

    it('responde 400 para JSON malformado e 413 para corpo grande', async () => {
      expect(await post('taxonomies', 'super', '{invalido')).toMatchObject({
        status: 400, body: { error: { code: 'INVALID_JSON' } },
      });
      expect(await post('taxonomies', 'super', { slug: 'x', name: 'n'.repeat(40_000) })).toMatchObject({
        status: 413, body: { error: { code: 'PAYLOAD_TOO_LARGE' } },
      });
    });

    it.each([
      ['taxonomies', { slug: 'Espaço / ../x', name: 'X' }],
      ['taxonomies', { slug: 'x', name: 'n'.repeat(161) }],
      ['taxonomies', { slug: 'x', name: 'a\u0000b' }],
      ['taxonomies', { slug: 'x', name: 'X', status: 'OUTRO' }],
      ['territories', { name: 'X', uf: 31 }],
      ['territories', { name: 'X', ibgeCode: '123' }],
    ])('responde 400 para %s com payload inválido %#', async (path, body) => {
      expect(await post(path, 'super', body)).toMatchObject({ status: 400, body: { error: { code: 'INVALID_INPUT' } } });
    });
  });

  describe('rascunho de RLS (G2-06)', () => {
    let client;

    beforeAll(async () => {
      const draft = await readFile(pathOf('../docs/engineering/gate-2/G2-06-rls-draft.sql'), 'utf8');
      const applied = draft.replace(/^ROLLBACK;.*$/m, 'COMMIT;');
      if (applied === draft) throw new Error('O rascunho deveria terminar em ROLLBACK.');
      await pool.query(applied);
      client = await pool.connect();
    });

    afterAll(() => client?.release());

    /** Executa como a role da aplicação e desfaz tudo ao final. */
    async function asApp(context, work) {
      await client.query('BEGIN');
      try {
        await client.query('SET LOCAL ROLE culturali_app');
        for (const [key, value] of Object.entries(context)) {
          await client.query('SELECT set_config($1, $2, true)', [`app.${key}`, value]);
        }
        return await work((sql, params) => client.query(sql, params));
      } finally {
        await client.query('ROLLBACK');
      }
    }

    const visitante = { user_id: 'id-visitante', role: 'VISITANTE' };
    const gestorA = { user_id: 'id-gestor-a', role: 'GESTOR', organization_id: 'org-a' };

    it.each(["role = 'SUPER_ADMIN'", "organization_id = 'org-a'"])('usuário não altera o próprio acesso: %s', async (set) => {
      await expect(
        asApp(visitante, (query) => query(`UPDATE app_user SET ${set} WHERE id = 'id-visitante'`)),
      ).rejects.toMatchObject({ code: '42501' });
    });

    it('login encontra e cria somente a própria identidade, como VISITANTE', async () => {
      await asApp({ firebase_uid: 'gestor-a' }, async (query) => {
        expect((await query('SELECT id FROM app_user')).rows).toEqual([{ id: 'id-gestor-a' }]);
      });
      const insert = `INSERT INTO app_user (id, firebase_uid, display_name, role) VALUES ('n', $1, 'N', $2)
        ON CONFLICT (firebase_uid) DO UPDATE SET display_name = EXCLUDED.display_name RETURNING role`;
      const contexto = { firebase_uid: 'novo' };
      expect((await asApp(contexto, (query) => query(insert, ['novo', 'VISITANTE']))).rows).toEqual([{ role: 'VISITANTE' }]);
      await expect(asApp(contexto, (query) => query(insert, ['novo', 'ADMIN']))).rejects.toMatchObject({ code: '42501' });
      await expect(asApp(contexto, (query) => query(insert, ['outro', 'VISITANTE']))).rejects.toMatchObject({ code: '42501' });
    });

    it('sem contexto, não enxerga usuários nem auditoria', async () => {
      await asApp({}, async (query) => {
        expect((await query('SELECT id FROM app_user')).rows).toEqual([]);
        expect((await query('SELECT id FROM audit_event')).rows).toEqual([]);
      });
    });

    it('gestor escreve só na própria organização', async () => {
      const insert = "INSERT INTO taxonomy (id, slug, name, status, organization_id) VALUES ('t', 't', 'T', 'DRAFT', $1) RETURNING id";
      expect((await asApp(gestorA, (query) => query(insert, ['org-a']))).rowCount).toBe(1);
      await expect(asApp(gestorA, (query) => query(insert, ['org-b']))).rejects.toMatchObject({ code: '42501' });
      await expect(asApp(gestorA, (query) => query(insert, [null]))).rejects.toMatchObject({ code: '42501' });
      const update = await asApp(gestorA, (query) => query("UPDATE taxonomy SET status = 'ARCHIVED' WHERE slug = 'areas'"));
      expect(update.rowCount).toBe(0);
    });

    it('auditoria é append-only e não aceita ator forjado', async () => {
      const insert = "INSERT INTO audit_event (id, actor_id, action, target_id) VALUES ('e', $1, 'X', 'x')";
      expect((await asApp(visitante, (query) => query(insert, ['id-visitante']))).rowCount).toBe(1);
      await expect(asApp(visitante, (query) => query(insert, ['id-super']))).rejects.toMatchObject({ code: '42501' });
      await expect(asApp(visitante, (query) => query('DELETE FROM audit_event'))).rejects.toMatchObject({ code: '42501' });
    });
  });
});
