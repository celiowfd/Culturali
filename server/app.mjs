// BFF mínimo do Culturali — F1 / P1-A (ADR-0007).
// Superfície somente leitura pública + identidade e autorização executáveis.
// Papéis nunca são aceitos do cliente; o papel vem da identidade interna no PostgreSQL.

import express from 'express';
import { decideAccess } from './authorization.mjs';
import { parseBody, taxonomySchema, territorySchema } from './validation.mjs';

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

function actorEvent(req) {
  return {
    actorId: req.context.userId,
    actorRole: req.context.role,
    organizationId: req.context.organizationId ?? null,
    traceId: req.get('x-trace-id') ?? null,
  };
}

const UNIQUE_VIOLATION = '23505';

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
      const user = await store.transaction(async (tx) => {
        const saved = await tx.upsertUser({
          firebaseUid: req.identity.uid,
          displayName: req.identity.name || 'Agente Cultural',
          email: req.identity.email,
          role: 'VISITANTE',
        });
        await audit.record({
          actorId: saved.id,
          actorRole: saved.role,
          action: 'AUTH_SESSION_CONTEXT',
          targetId: saved.id,
          reason: 'Sessão derivada de token verificado; papel interno padrão VISITANTE.',
          traceId: req.get('x-trace-id') ?? null,
          redacted: true,
        }, tx);
        return saved;
      });
      return res.status(201).json({
        context: toContext(user),
        profile: { displayName: user.displayName, email: user.email ?? null },
      });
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

  // Mutação e auditoria compartilham a transação: sem trilha, nada é gravado.
  app.post('/api/v1/taxonomies', verifyBearer, loadContext, async (req, res, next) => {
    try {
      const { data, message } = parseBody(taxonomySchema, req.body);
      if (!data) return problem(res, 400, 'INVALID_INPUT', message);

      const outcome = await store.transaction(async (tx) => {
        const existing = await tx.findTaxonomyBySlugForUpdate(data.slug);
        // A organização vem do registro gravado; só um registro novo assume a do ator.
        const organizationId = existing ? existing.organization_id : req.context.organizationId ?? null;
        const decision = authorize({
          context: req.context,
          action: 'taxonomy:write',
          resource: { organizationId: organizationId ?? undefined },
        });
        if (!decision.allowed) {
          await audit.record({
            ...actorEvent(req),
            action: 'TAXONOMY_WRITE_DENIED',
            targetId: data.slug,
            reason: decision.reason,
            redacted: true,
          }, tx);
          return { denied: true };
        }

        const values = { name: data.name, status: data.status ?? existing?.status ?? 'DRAFT', source: 'bff' };
        const item = existing
          ? await tx.updateTaxonomy({ id: existing.id, ...values })
          : await tx.insertTaxonomy({ slug: data.slug, organizationId, ...values });
        await audit.record({
          ...actorEvent(req),
          action: 'TAXONOMY_UPSERT',
          targetId: item.id,
          reason: existing ? 'Taxonomia atualizada via BFF.' : 'Taxonomia criada via BFF.',
          before: existing ? { slug: existing.slug, name: existing.name, status: existing.status } : undefined,
          after: { slug: item.slug, name: item.name, status: item.status },
          redacted: false,
        }, tx);
        return { item, created: !existing };
      });

      if (outcome.denied) return problem(res, 403, 'FORBIDDEN', 'Sem permissão para alterar taxonomia.');
      return res.status(outcome.created ? 201 : 200).json({ item: outcome.item });
    } catch (error) {
      return next(error);
    }
  });

  app.post('/api/v1/territories', verifyBearer, loadContext, async (req, res, next) => {
    try {
      const { data, message } = parseBody(territorySchema, req.body);
      if (!data) return problem(res, 400, 'INVALID_INPUT', message);

      const organizationId = req.context.organizationId ?? null;
      const outcome = await store.transaction(async (tx) => {
        const decision = authorize({
          context: req.context,
          action: 'territory:write',
          resource: { organizationId: organizationId ?? undefined },
        });
        if (!decision.allowed) {
          await audit.record({
            ...actorEvent(req),
            action: 'TERRITORY_WRITE_DENIED',
            targetId: data.ibgeCode ?? data.name,
            reason: decision.reason,
            redacted: true,
          }, tx);
          return { denied: true };
        }

        const item = await tx.insertTerritory({ ...data, source: 'bff', organizationId });
        await audit.record({
          ...actorEvent(req),
          action: 'TERRITORY_UPSERT',
          targetId: item.id,
          reason: 'Território criado via BFF.',
          after: data,
          redacted: false,
        }, tx);
        return { item };
      });

      if (outcome.denied) return problem(res, 403, 'FORBIDDEN', 'Sem permissão para alterar território.');
      return res.status(201).json({ item: outcome.item });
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
    if (error.code === UNIQUE_VIOLATION) {
      return problem(res, 409, 'CONFLICT', 'Já existe um registro com esses dados.');
    }
    if (error.type === 'entity.too.large') {
      return problem(res, 413, 'PAYLOAD_TOO_LARGE', 'Corpo da requisição acima do limite permitido.');
    }
    if (error.type === 'entity.parse.failed') {
      return problem(res, 400, 'INVALID_JSON', 'JSON inválido.');
    }
    // Demais erros do cliente detectados pelo Express (charset, encoding, URL malformada).
    if (error.status >= 400 && error.status < 500) {
      return problem(res, error.status, 'BAD_REQUEST', 'Requisição inválida.');
    }
    console.error('[bff]', error.message);
    return problem(res, 500, 'INTERNAL_ERROR', 'Erro interno do servidor.');
  });

  return app;
}
