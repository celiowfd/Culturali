import { describe, expect, it } from 'vitest';
import { decideAccess, ROLES } from './authorization.mjs';

const base = { userId: 'u-1', role: 'VISITANTE', organizationId: null, territoryId: null };

describe('política RBAC + ABAC executável', () => {
  it('mantém os sete papéis do contrato', () => {
    expect(ROLES).toEqual([
      'VISITANTE', 'AGENTE', 'GESTOR', 'CURADOR', 'EDITOR', 'ADMIN', 'SUPER_ADMIN',
    ]);
  });

  it('nega sem contexto válido', () => {
    expect(decideAccess({ context: null, action: 'taxonomy:read' }).allowed).toBe(false);
    expect(decideAccess({ context: { role: 'INVENTADO' }, action: 'taxonomy:read' }).allowed).toBe(false);
  });

  it('permite leitura pública a visitante', () => {
    expect(decideAccess({ context: base, action: 'taxonomy:read' }).allowed).toBe(true);
    expect(decideAccess({ context: base, action: 'territory:read' }).allowed).toBe(true);
  });

  it('nega auditoria a não administradores', () => {
    expect(decideAccess({ context: { ...base, role: 'EDITOR' }, action: 'audit:read' }).allowed).toBe(false);
    expect(decideAccess({ context: { ...base, role: 'ADMIN' }, action: 'audit:read' }).allowed).toBe(true);
  });

  it('permite ao agente alterar apenas recurso próprio', () => {
    const agente = { ...base, role: 'AGENTE' };
    expect(decideAccess({ context: agente, action: 'profile:update', resource: { ownerId: 'u-1' } }).allowed).toBe(true);
    expect(decideAccess({ context: agente, action: 'profile:update', resource: { ownerId: 'u-2' } }).allowed).toBe(false);
  });

  it('separa curadoria de publicação', () => {
    const curador = { ...base, role: 'CURADOR' };
    expect(decideAccess({ context: curador, action: 'curation:decide' }).allowed).toBe(true);
    expect(decideAccess({ context: curador, action: 'cms:publish' }).allowed).toBe(false);
  });

  it('aplica ABAC de organização mesmo para ADMIN', () => {
    const admin = { ...base, role: 'ADMIN', organizationId: 'org-a' };
    const decision = decideAccess({
      context: admin,
      action: 'identity:manage',
      resource: { organizationId: 'org-b' },
    });
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toBe('ORGANIZACAO_DIFERENTE');
  });

  it('limita escrita de taxonomia a gestor da organização', () => {
    const gestor = { ...base, role: 'GESTOR', organizationId: 'org-a' };
    expect(decideAccess({ context: gestor, action: 'taxonomy:write', resource: { organizationId: 'org-a' } }).allowed).toBe(true);
    expect(decideAccess({ context: gestor, action: 'taxonomy:write', resource: { organizationId: 'org-b' } }).allowed).toBe(false);
  });
});
