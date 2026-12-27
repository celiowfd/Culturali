import { describe, expect, it } from 'vitest';
import { decideAccess, ROLES } from './authorization.mjs';

const base = { userId: 'u-1', role: 'VISITANTE', organizationId: null, territoryId: null };

describe('politica RBAC + ABAC executavel', () => {
  it('mantem os sete papeis do contrato', () => {
    expect(ROLES).toEqual([
      'VISITANTE', 'AGENTE', 'GESTOR', 'CURADOR', 'EDITOR', 'ADMIN', 'SUPER_ADMIN',
    ]);
  });

  it('nega sem contexto valido', () => {
    expect(decideAccess({ context: null, action: 'taxonomy:read' }).allowed).toBe(false);
    expect(decideAccess({ context: { role: 'INVENTADO' }, action: 'taxonomy:read' }).allowed).toBe(false);
  });

  it('permite leitura publica a visitante', () => {
    expect(decideAccess({ context: base, action: 'taxonomy:read' }).allowed).toBe(true);
    expect(decideAccess({ context: base, action: 'territory:read' }).allowed).toBe(true);
  });

  it('nega auditoria a nao administradores', () => {
    expect(decideAccess({ context: { ...base, role: 'EDITOR' }, action: 'audit:read' }).allowed).toBe(false);
    expect(decideAccess({ context: { ...base, role: 'ADMIN' }, action: 'audit:read' }).allowed).toBe(true);
  });

  it('permite ao agente alterar apenas recurso proprio', () => {
    const agente = { ...base, role: 'AGENTE' };
    expect(decideAccess({ context: agente, action: 'profile:update', resource: { ownerId: 'u-1' } }).allowed).toBe(true);
    expect(decideAccess({ context: agente, action: 'profile:update', resource: { ownerId: 'u-2' } }).allowed).toBe(false);
  });

  it('separa curadoria de publicacao', () => {
    const curador = { ...base, role: 'CURADOR' };
    expect(decideAccess({ context: curador, action: 'curation:decide' }).allowed).toBe(true);
    expect(decideAccess({ context: curador, action: 'cms:publish' }).allowed).toBe(false);
  });

  it('aplica ABAC de organizacao mesmo para ADMIN', () => {
    const admin = { ...base, role: 'ADMIN', organizationId: 'org-a' };
    const decision = decideAccess({
      context: admin,
      action: 'identity:manage',
      resource: { organizationId: 'org-b' },
    });
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toBe('ORGANIZACAO_DIFERENTE');
  });

  it('limita escrita de taxonomia a gestor da organizacao', () => {
    const gestor = { ...base, role: 'GESTOR', organizationId: 'org-a' };
    expect(decideAccess({ context: gestor, action: 'taxonomy:write', resource: { organizationId: 'org-a' } }).allowed).toBe(true);
    expect(decideAccess({ context: gestor, action: 'taxonomy:write', resource: { organizationId: 'org-b' } }).allowed).toBe(false);
  });

  it('impede gestor de alterar registro global ou de escrever sem organizacao', () => {
    const gestor = { ...base, role: 'GESTOR', organizationId: 'org-a' };
    for (const action of ['taxonomy:write', 'territory:write']) {
      expect(decideAccess({ context: gestor, action, resource: {} }).allowed).toBe(false);
      expect(decideAccess({ context: { ...gestor, organizationId: undefined }, action, resource: {} }).allowed).toBe(false);
    }
  });

  it('nega acoes desconhecidas por padrao (fail-closed)', () => {
    const gestor = { ...base, role: 'GESTOR', organizationId: 'org-a' };
    expect(decideAccess({ context: gestor, action: 'unknown:action' }).allowed).toBe(false);
    expect(decideAccess({ context: gestor, action: 'unknown:action' }).reason).toBe('ACAO_DESCONHECIDA');
  });

  it('nega escrita para visitante e leitura privada sem ownership', () => {
    expect(decideAccess({ context: base, action: 'application:create', resource: { ownerId: 'u-2' } }).allowed).toBe(false);
    expect(decideAccess({ context: { ...base, role: 'AGENTE' }, action: 'profile:read', resource: { ownerId: 'u-2' } }).allowed).toBe(false);
  });

  it('permite editor editar CMS mas nao decidir curadoria', () => {
    const editor = { ...base, role: 'EDITOR' };
    expect(decideAccess({ context: editor, action: 'cms:edit' }).allowed).toBe(true);
    expect(decideAccess({ context: editor, action: 'curation:decide' }).allowed).toBe(false);
  });
});
