import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from './app.mjs';
import { createAudit } from './audit.mjs';

let server;
let baseUrl;
let authMode = 'CONFIGURED';
let userOverride = {};

function makeAuth() {
  return {
    get status() { return authMode; },
    async verifyIdToken(token) {
      if (token !== 'token-valido') {
        const err = new Error('invalid');
        err.code = 'INVALID_TOKEN';
        throw err;
      }
      return { uid: 'uid-1', email: 'agente@example.invalid', name: 'Agente Teste' };
    },
  };
}

function makeStore() {
  const base = { id: 'u-1', firebaseUid: 'uid-1', displayName: 'Agente', email: 'agente@example.invalid', role: 'VISITANTE', organizationId: null, territoryId: null };
  return {
    async health() { return true; },
    async findUserByFirebaseUid(uid) { if (uid !== 'uid-1' || userOverride.missing) return null; return { ...base, ...userOverride }; },
    async upsertUser(input) { return { ...base, ...input }; },
    async listTaxonomies() { return []; },
    async listTerritories() { return []; },
    async appendAudit() {},
  };
}

beforeEach(async () => {
  authMode = 'CONFIGURED';
  userOverride = {};
  const store = makeStore();
  const app = createApp({ store, auth: makeAuth(), audit: createAudit(store) });
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});
afterEach(async () => { await new Promise((resolve) => server.close(resolve)); });

async function post(path, token, body) {
  const response = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

describe('G2-05 access-check contract (BFF)', () => {
  it('denies unknown action (fail-closed)', async () => {
    userOverride = { role: 'GESTOR', organizationId: 'org-a' };
    const res = await post('/api/v1/access-check', 'token-valido', { action: 'unknown:action', resource: {} });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ allowed: false, reason: 'ACAO_DESCONHECIDA' });
  });

  it('denies cross-organization access even for ADMIN', async () => {
    userOverride = { role: 'ADMIN', organizationId: 'org-a' };
    const res = await post('/api/v1/access-check', 'token-valido', { action: 'identity:manage', resource: { organizationId: 'org-b' } });
    expect(res.body).toMatchObject({ allowed: false, reason: 'ORGANIZACAO_DIFERENTE' });
  });

  it('denies visitor write but allows public read action', async () => {
    userOverride = { role: 'VISITANTE' };
    const write = await post('/api/v1/access-check', 'token-valido', { action: 'application:create', resource: { ownerId: 'u-2' } });
    expect(write.body.allowed).toBe(false);
    const read = await post('/api/v1/access-check', 'token-valido', { action: 'taxonomy:read', resource: {} });
    expect(read.body.allowed).toBe(true);
  });

  it('requires auth for access-check', async () => {
    const res = await post('/api/v1/access-check', undefined, { action: 'taxonomy:read' });
    expect(res.status).toBe(401);
  });
});
