// BFF mínimo do Culturali — F1 / P1-A (ADR-0007).
// Superfície somente leitura pública + identidade e autorização executáveis.
// Papéis nunca são aceitos do cliente; o papel vem da identidade interna no PostgreSQL.

import express from 'express';
import { decideAccess } from './authorization.mjs';

const SECURITY_HEADERS = {
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Cache-Control': 'no-store',
};

function problem(res, status, code, message) {
  return res.status(status).json({ error: { code, message } });
}

function toContext(user) {
  return {
    userId: user.id,
    firebaseUid: user.firebaseUid,
    role: user.role,
    organizationId: user.organizationId ?? undefined,
    territoryId: user.territoryId ?? undefined,
  };
}

export function createApp({ store, auth, audit, authorize = decideAccess }) {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) res.setHeader(name, value);
    next();
  });
  app.use(express.json({ limit: '32kb' }));

  async function verifyBearer(req, res, next) {
    const header = req.get('authorization') ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!token) return problem(res, 401, 'UNAUTHORIZED', 'Bearer token obrigatório.');

    try {
      req.identity = await auth.verifyIdToken(token);
      return next();
    } catch (error) {
      if (error.code === 'AUTH_NOT_CONFIGURED') {
        return problem(res, 503, 'AUTH_NOT_CONFIGURED', 'Firebase Auth não está configurado neste ambiente.');
      }
      return problem(res, 401, 'INVALID_TOKEN', 'Token inválido, expirado ou não verificado.');
    }
  }

  async function loadContext(req, res, next) {
    try {
      const user = await store.findUserByFirebaseUid(req.identity.uid);
      if (!user) {
        return problem(res, 403, 'NO_INTERNAL_IDENTITY', 'Crie a identidade interna via POST /api/v1/auth/session-context.');
      }
      req.context = toContext(user);
      return next();
    } catch {
      return problem(res, 503, 'DB_UNAVAILABLE', 'Banco de dados indisponível.');
    }
  }

  app.get('/api/v1/health', async (_req, res) => {
    try {
      await store.health();
      return res.json({
        status: 'ok',
        database: 'connected',
        auth: auth.status,
        time: new Date().toISOString(),
      });
    } catch {
      return problem(res, 503, 'DB_UNAVAILABLE', 'Banco de dados indisponível.');
    }
  });

  app.post('/api/v1/auth/session-context', verifyBearer, async (req, res, next) => {
    try {
      // Papel interno padrão: o token nunca concede ADMIN, CURADOR ou EDITOR.
      const user = await store.upsertUser({
        firebaseUid: req.identity.uid,
        displayName: req.identity.name || 'Agente Cultural',
        email: req.identity.email,
        role: 'VISITANTE',
      });
      await audit.record({
        actorId: user.id,
        actorRole: user.role,
        action: 'AUTH_SESSION_CONTEXT',
        targetId: user.id,
        reason: 'Sessão derivada de token verificado; papel interno padrão VISITANTE.',
        traceId: req.get('x-trace-id') ?? null,
        redacted: true,
      });
      return res.status(201).json({ context: toContext(user) });
    } catch (error) {
      return next(error);
    }
  });

  app.get('/api/v1/me', verifyBearer, loadContext, (req, res) => {
    res.json({ context: req.context });
  });

  app.get('/api/v1/taxonomies', async (_req, res, next) => {
    try {
      res.json({ items: await store.listTaxonomies() });
    } catch (error) {
      return next(error);
    }
  });

  app.get('/api/v1/territories', async (_req, res, next) => {
    try {
      // Geometria nunca é devolvida em endpoint público: só dados não sensíveis.
      res.json({ items: await store.listTerritories({ includeGeometry: false }) });
    } catch (error) {
      return next(error);
    }
  });

  app.post('/api/v1/taxonomies', verifyBearer, loadContext, async (req, res, next) => {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const slug = typeof body.slug === 'string' ? body.slug.trim() : '';
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const status = typeof body.status === 'string' ? body.status.trim() : 'DRAFT';
      if (!slug || !name) return problem(res, 400, 'INVALID_INPUT', 'slug e name sao obrigatorios.');
      if (!['DRAFT', 'ACTIVE', 'ARCHIVED'].includes(status)) return problem(res, 400, 'INVALID_INPUT', 'status invalido.');

      const resource = { organizationId: req.context.organizationId };
      const decision = authorize({ context: req.context, action: 'taxonomy:write', resource });
      if (!decision.allowed) {
        await audit.record({
          actorId: req.context.userId,
          actorRole: req.context.role,
          organizationId: req.context.organizationId ?? null,
          action: 'TAXONOMY_WRITE_DENIED',
          targetId: slug,
          reason: decision.reason,
          traceId: req.get('x-trace-id') ?? null,
          redacted: true,
        });
        return problem(res, 403, 'FORBIDDEN', 'Sem permissao para alterar taxonomia.');
      }

      const item = await store.upsertTaxonomy({ slug, name, status, source: 'bff' });
      await audit.record({
        actorId: req.context.userId,
        actorRole: req.context.role,
        organizationId: req.context.organizationId ?? null,
        action: 'TAXONOMY_UPSERT',
        targetId: item.id ?? slug,
        reason: 'Taxonomia criada/atualizada via BFF.',
        traceId: req.get('x-trace-id') ?? null,
        after: { slug, name, status },
        redacted: false,
      });
      return res.status(201).json({ item });
    } catch (error) {
      return next(error);
    }
  });

  app.post('/api/v1/territories', verifyBearer, loadContext, async (req, res, next) => {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const uf = typeof body.uf === 'string' ? body.uf.trim().toUpperCase() : null;
      const ibgeCode = typeof body.ibgeCode === 'string' ? body.ibgeCode.trim() : null;
      if (!name) return problem(res, 400, 'INVALID_INPUT', 'name e obrigatorio.');
      if (uf && !/^[A-Z]{2}$/.test(uf)) return problem(res, 400, 'INVALID_INPUT', 'uf invalida.');

      const resource = { organizationId: req.context.organizationId };
      const decision = authorize({ context: req.context, action: 'territory:write', resource });
      if (!decision.allowed) {
        await audit.record({
          actorId: req.context.userId,
          actorRole: req.context.role,
          organizationId: req.context.organizationId ?? null,
          action: 'TERRITORY_WRITE_DENIED',
          targetId: ibgeCode ?? name,
          reason: decision.reason,
          traceId: req.get('x-trace-id') ?? null,
          redacted: true,
        });
        return problem(res, 403, 'FORBIDDEN', 'Sem permissao para alterar territorio.');
      }

      const item = await store.upsertTerritory({ name, uf, ibgeCode, source: 'bff' });
      await audit.record({
        actorId: req.context.userId,
        actorRole: req.context.role,
        organizationId: req.context.organizationId ?? null,
        action: 'TERRITORY_UPSERT',
        targetId: item.id ?? name,
        reason: 'Territorio criado/atualizado via BFF.',
        traceId: req.get('x-trace-id') ?? null,
        after: { name, uf, ibgeCode },
        redacted: false,
      });
      return res.status(201).json({ item });
    } catch (error) {
      return next(error);
    }
  });
  app.post('/api/v1/access-check', verifyBearer, loadContext, async (req, res, next) => {
    try {
      const { action, resource } = req.body ?? {};
      if (typeof action !== 'string' || !action.trim()) {
        return problem(res, 400, 'INVALID_ACTION', 'action é obrigatório.');
      }
      const decision = authorize({
        context: req.context,
        action: action.trim(),
        resource: resource && typeof resource === 'object' ? resource : {},
      });
      await audit.record({
        actorId: req.context.userId,
        actorRole: req.context.role,
        action: 'ACCESS_DECISION',
        targetId: String(action),
        reason: `Decisão solicitada via BFF: ${decision.reason}.`,
        traceId: req.get('x-trace-id') ?? null,
        redacted: true,
      });
      return res.json(decision);
    } catch (error) {
      return next(error);
    }
  });

  app.use((_req, res) => problem(res, 404, 'NOT_FOUND', 'Recurso não encontrado.'));

  app.use((error, _req, res, _next) => {
    console.error('[bff]', error.message);
    return problem(res, 500, 'INTERNAL_ERROR', 'Erro interno do servidor.');
  });

  return app;
}
