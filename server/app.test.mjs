import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from './app.mjs';
import { createAudit } from './audit.mjs';

let server;
let baseUrl;
let events;
let userOverride;
let authMode = 'CONFIGURED';

function makeAuth() {
  return {
    get status() {
      return authMode;
    },
    async verifyIdToken(token) {
      if (authMode === 'NOT_CONFIGURED') {
        const error = new Error('não configurado');
        error.code = 'AUTH_NOT_CONFIGURED';
        throw error;
      }
      if (token !== 'token-valido') {
        const error = new Error('inválido');
        error.code = 'INVALID_TOKEN';
        throw error;
      }
      return { uid: 'uid-1', email: 'agente@example.invalid', name: 'Agente Teste' };
    },
  };
}

function makeStore() {
  const user = {
    id: 'u-1',
    firebaseUid: 'uid-1',
    displayName: 'Agente Teste',
    email: 'agente@example.invalid',
    role: 'VISITANTE',
    organizationId: null,
    territoryId: null,
  };

  return {
    async health() {
      return true;
    },
    async findUserByFirebaseUid(uid) {
      if (userOverride.missing) return null;
      return uid === 'uid-1' ? { ...user, ...userOverride } : null;
    },
    async upsertUser(input) {
      return { ...user, ...input, role: input.role ?? 'VISITANTE' };
    },
    async listTaxonomies() {
      return [{ id: 'tax-1', slug: 'areas', name: 'Áreas', version: 1, status: 'ACTIVE', terms: [] }];
    },
    async listTerritories({ includeGeometry = false } = {}) {
      return [{
        id: 'ter-1',
        name: 'Oliveira',
        uf: 'MG',
        source: 'synthetic',
        verified_at: null,
        geometry_public: false,
        geometry_json: includeGeometry ? { type: 'Point' } : null,
      }];
    },
    async appendAudit(event) {
      events.push(event);
    },
  };
}

beforeEach(async () => {
  events = [];
  userOverride = {};
  authMode = 'CONFIGURED';
  const store = makeStore();
  const app = createApp({ store, auth: makeAuth(), audit: createAudit(store) });
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

afterEach(async () => {
  await new Promise((resolve) => server.close(resolve));
});

async function get(path, token) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: token ? { authorization: `Bearer ${token}` } : {},
  });
  return { status: response.status, body: await response.json() };
}

async function post(path, token, body) {
  const response = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

describe('BFF /api/v1', () => {
  it('expõe health sem vazar segredos', async () => {
    const result = await get('/api/v1/health');
    expect(result.status).toBe(200);
    expect(result.body.status).toBe('ok');
    expect(result.body.database).toBe('connected');
    expect(result.body.auth).toBe('CONFIGURED');
  });

  it('serve taxonomias e territórios publicamente, sem geometria', async () => {
    const taxonomies = await get('/api/v1/taxonomies');
    expect(taxonomies.status).toBe(200);
    expect(taxonomies.body.items[0].slug).toBe('areas');

    const territories = await get('/api/v1/territories');
    expect(territories.status).toBe(200);
    expect(territories.body.items[0].geometry_json).toBeNull();
  });

  it('exige token para /me', async () => {
    const result = await get('/api/v1/me');
    expect(result.status).toBe(401);
    expect(result.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejeita token inválido', async () => {
    const result = await get('/api/v1/me', 'token-invalido');
    expect(result.status).toBe(401);
    expect(result.body.error.code).toBe('INVALID_TOKEN');
  });

  it('responde 503 quando Firebase não está configurado', async () => {
    authMode = 'NOT_CONFIGURED';
    const result = await get('/api/v1/me', 'token-valido');
    expect(result.status).toBe(503);
    expect(result.body.error.code).toBe('AUTH_NOT_CONFIGURED');
  });

  it('exige identidade interna antes de /me', async () => {
    userOverride = { missing: true };
    const result = await get('/api/v1/me', 'token-valido');
    expect(result.status).toBe(403);
    expect(result.body.error.code).toBe('NO_INTERNAL_IDENTITY');
  });

  it('cria sessão com papel interno VISITANTE e registra auditoria', async () => {
    const result = await post('/api/v1/auth/session-context', 'token-valido');
    expect(result.status).toBe(201);
    expect(result.body.context.role).toBe('VISITANTE');
    expect(events).toHaveLength(1);
    expect(events[0].action).toBe('AUTH_SESSION_CONTEXT');
    expect(events[0].reason).toContain('VISITANTE');
  });

  it('avalia autorização executável via BFF', async () => {
    const denied = await post('/api/v1/access-check', 'token-valido', {
      action: 'audit:read',
      resource: {},
    });
    expect(denied.status).toBe(200);
    expect(denied.body.allowed).toBe(false);

    userOverride = { role: 'ADMIN' };
    const allowed = await post('/api/v1/access-check', 'token-valido', {
      action: 'audit:read',
      resource: {},
    });
    expect(allowed.body.allowed).toBe(true);
  });

  it('rejeita action vazia', async () => {
    const result = await post('/api/v1/access-check', 'token-valido', { action: '' });
    expect(result.status).toBe(400);
    expect(result.body.error.code).toBe('INVALID_ACTION');
  });
});
