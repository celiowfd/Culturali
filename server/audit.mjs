// Trilha de auditoria executável — F1 / AUD-01.
// Eventos sensíveis são redactados por padrão; reason é obrigatório para mutações.

const MUTATION_ACTIONS = new Set([
  'AUTH_SESSION_CONTEXT',
  'ACCESS_DECISION',
  'CMS_EDIT',
  'PUBLICATION_REQUEST',
  'CURATION_DECISION',
]);

export function createAudit(store) {
  return {
    async record(event) {
      const redacted = event.redacted ?? false;
      if (MUTATION_ACTIONS.has(event.action) && !event.reason) {
        throw new Error(`Evento ${event.action} exige reason.`);
      }

      await store.appendAudit({
        ...event,
        redacted,
        before: redacted ? undefined : event.before,
        after: redacted ? undefined : event.after,
      });
    },
  };
}
