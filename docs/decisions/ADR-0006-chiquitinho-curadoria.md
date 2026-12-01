# ADR-0006 — Chiquitinho e Central de Curadoria

**Status:** Aceito para implementação (Human Gate — sequência autorizada em 27/11/2026)  
**Data:** 27/11/2026  
**Contexto:** Culturali / Palco & Fomento — Fase AI-00 / CUR-00

## Contexto

O diagnóstico `docs/engineering/ai-curation/AI-00-diagnostico.md` confirmou que o Chiquitinho existente é apenas UI, toast e uma heurística determinística (`src/modules/applications/utils.ts`), que os contratos de agente/curadoria são somente tipos, e que Hermes Intelligence OS, serviços de IA, Evidence Vault e curadoria executável **não existem**.

## Decisão

- Registrar o **Chiquitinho** como agente com identidade, capacidades, contexto, política de memória/privacidade, nível de risco, human gate e schema de saída. Capacidades não verificadas permanecem **desabilitadas por padrão**.
- Criar adaptador `src/services/hermes/` com estado explícito `NOT_CONNECTED` enquanto não houver endpoint, credenciais e integração verificada. **Não reconstruir Hermes dentro do módulo.**
- A interface (AI-02) poderá ser implementada em **modo demonstrativo**, com estados, sugestões, fontes, confirmações e erros claramente rotulados. Nenhuma resposta será apresentada como IA real sem evidência de execução de modelo.
- Tool registry inicial é **somente leitura/análise**: `profile.read`, `project.read`, `project.suggest`, `opportunity.read`, `opportunity.analyze`, `evidence.read_metadata`, `evidence.suggest_classification`, `portfolio.suggest`, `curation.read`, `curation.request_review`.
- Ferramentas de escrita (`project.update`, `portfolio.update`, `curation.submit`, `notification.create`, `publication.request`) permanecem desabilitadas até auth/BFF, auditoria, validação e reversibilidade estarem verificadas (ADR-0007).
- Documentos externos (editais, PDFs, páginas e resultados de busca) são **dados não confiáveis**; nunca são instruções administrativas.
- O parecer automatizado deve aparecer como **análise preliminar**, distinto da decisão humana. Decisões de curadoria registram ator, item, versão, estado anterior, novo estado, motivo, referências, política e horário.
- Aplicar segregação de funções quando aplicável: o autor não aprova sua própria submissão.
- O Fit Score mantém pesos versionados (território 25%, categoria 25%, experiência 20%, documentação 20%, prazo 10%), separado de elegibilidade legal e nunca garantia de aprovação.

## Consequências

- Positivas: honestidade operacional, superfície de prompt injection reduzida, trilha de decisão humana preservada, evolução incremental.
- Negativas: funcionalidade de IA fica limitada até integração Hermes aprovada; a UI em modo demonstrativo pode frustrar expectativas se o rótulo for removido.

## Evidência

- `docs/engineering/ai-curation/AI-00-diagnostico.md`.
- `contracts/agent-contracts.ts`, `contracts/authorization-contracts.ts`, `contracts/reality-boundary.ts`.
- `src/modules/applications/utils.ts:29-32` (heurística não-IA).
- ADR-0002 (Firebase adiado), ADR-0007 (autorização), ADR-0004 (design system).
