# ADR-0013 — Fronteira Website/WordPress ↔ BFF do Culturali

**Status:** Aceito como princípio de arquitetura (Human Gate 1 — 27/11/2026)  
**Data:** 27/11/2026  
**Contexto:** Definir limite entre conteúdo público e domínio operacional

## Contexto

O Website público precisa de conteúdo editável e, no futuro, de dados autorizados do Guia Cultural. O domínio Culturali possui entidades sensíveis (inscrições, curadoria, evidências, pagamentos) e autorização ainda não executável (ADR-0007, F-03).

## Decisão

- Nenhuma superfície pública (React ou WordPress) acessa PostgreSQL do Culturali diretamente.
- Toda informação de domínio exposta publicamente passa por BFF com autorização executável, contratos versionados e campos públicos explícitos.
- WordPress, se adotado, mantém sua própria base de conteúdo e publica páginas/_posts; integrações com o domínio usam APIs autorizadas do BFF.
- O Website React atual permanece somente com dados locais fictícios; nenhum `fetch` é feito nesta frente.
- Publicação real de perfil exige identidade verificada, consentimento, revisão humana e trilha de auditoria — todos ainda não implementados.

## Consequências

- Positivas: reduz superfície de exposição; permite evoluir CMS e domínio em ritmos diferentes.
- Negativas: BFF ainda não existe (ADR-0007), então nenhum dado real pode ser integrado agora.

## Evidência

- `contracts/authorization-contracts.ts`, `docs/decisions/ADR-0007-autorizacao-executavel-bff.md`.
- `src/modules/public/data.ts` (dados locais, sem chamadas de rede).
