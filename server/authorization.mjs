// Politica executavel de RBAC + ABAC - F1 / ADR-0007.
// Os papeis repetem contracts/authorization-contracts.ts. Qualquer divergencia e erro de contrato.
// Nenhuma decisao aqui publica conteudo: publicacao exige aprovacao humana separada.

export const ROLES = Object.freeze([
  'VISITANTE',
  'AGENTE',
  'GESTOR',
  'CURADOR',
  'EDITOR',
  'ADMIN',
  'SUPER_ADMIN',
]);

const PUBLIC_ACTIONS = new Set([
  'taxonomy:read',
  'territory:read',
  'event:read',
  'project:read',
  'publication:read',
]);

const allow = (reason) => ({ allowed: true, reason });
const deny = (reason) => ({ allowed: false, reason });

/**
 * @param {object} input
 * @param {{userId:string, role:string, organizationId?:string, territoryId?:string}|null} input.context
 * @param {string} input.action
 * @param {{ownerId?:string, organizationId?:string, territoryId?:string}} [input.resource]
 * @returns {{allowed:boolean, reason:string}}
 */
export function decideAccess({ context, action, resource = {} }) {
  if (!context || !ROLES.includes(context.role)) return deny('SEM_CONTEXTO_VALIDO');

  if (context.organizationId && resource.organizationId && context.organizationId !== resource.organizationId) {
    return deny('ORGANIZACAO_DIFERENTE');
  }

  if (context.role === 'SUPER_ADMIN') return allow('SUPER_ADMIN');
  if (context.role === 'ADMIN') return allow('ADMIN');
  if (PUBLIC_ACTIONS.has(action)) return allow('LEITURA_PUBLICA');

  const isOwner = Boolean(context.userId && context.userId === resource.ownerId);
  const sameOrganization = Boolean(
    context.organizationId && context.organizationId === resource.organizationId,
  );

  switch (action) {
    case 'profile:read':
      return isOwner || sameOrganization ? allow('PROPRIO_OU_ORGANIZACAO') : deny('SEM_PERMISSAO');

    case 'profile:update':
    case 'application:create':
    case 'application:update':
      return isOwner ? allow('PROPRIO_RECURSO') : deny('SEM_PERMISSAO');

    case 'taxonomy:write':
    case 'territory:write':
      // Recurso sem organizacao e global: gestor de organizacao nao pode altera-lo.
      return context.role === 'GESTOR' && sameOrganization
        ? allow('GESTOR')
        : deny('SEM_PERMISSAO');

    case 'curation:decide':
      return context.role === 'CURADOR' ? allow('CURADOR') : deny('SEM_PERMISSAO');

    case 'cms:edit':
      return context.role === 'EDITOR' ? allow('EDITOR') : deny('SEM_PERMISSAO');

    case 'cms:publish':
      // EDITOR prepara; a aprovacao e humana e separada (ADMIN). Aqui so se autoriza o pedido.
      return context.role === 'EDITOR' || context.role === 'ADMIN'
        ? allow('SOLICITACAO_DE_PUBLICACAO')
        : deny('SEM_PERMISSAO');

    case 'audit:read':
    case 'identity:manage':
      return deny('SEM_PERMISSAO');

    default:
      return deny('ACAO_DESCONHECIDA');
  }
}
