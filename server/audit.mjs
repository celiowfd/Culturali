// Trilha de auditoria executável — F1 / AUD-01.
// Eventos sensíveis são redactados por padrão; reason é obrigatório para mutações.

const MUTATION_ACTIONS = new Set([
  'AUTH_SESSION_CONTEXT',
  'TAXONOMY_UPSERT',
  'TERRITORY_UPSERT',
  'ACCESS_DECISION',
  'CMS_EDIT',
  'PUBLICATION_REQUEST',
  'CURATION_DECISION',
]);

export function createAudit(store) {
  return {
    // `target` permite gravar o evento na mesma transação da mutação auditada.
    async record(event, target = store) {
      const redacted = event.redacted ?? false;
      if (MUTATION_ACTIONS.has(event.action) && !event.reason) {
        throw new Error(`Evento ${event.action} exige reason.`);
      }

      await target.appendAudit({
        ...event,
        redacted,
        before: redacted ? undefined : event.before,
        after: redacted ? undefined : event.after,
      });
    },
  };
}
