# CULTURALI — MASTER CONSOLIDADO v3.0

**Pacote executável de planejamento e documentação Markdown.** Data de consolidação: 2026-11-27. Idioma: pt-BR.

## Início rápido
1. Copie **este pacote** para uma pasta de importação do workspace (por exemplo `.imports/culturali-master-v3/`), **não** sobrescreva arquivos existentes do repositório.
2. Leia `prompts/START-DOCUMENTACAO-GUIADA.md` para iniciar a documentação e o diagnóstico sem modificar código. Alternativamente, `prompts/START-EXECUCAO-GUIADA.md` inicia F0.
3. Após Human Gate 1, utilize `prompts/MASTER-EXECUCAO-AUTOMATIZADA-v3.0.md` para orquestrar todas as fases F0–F9, sempre com controles de risco.
4. O executor deve detectar o repositório real, comparar documentos e **propor** caminhos e alterações antes de qualquer migração ou substituição.

## Documentos-chave
- `docs/consolidation/CONSOLIDACAO-DECISOES-E-CHATS.md` — síntese dos temas e decisões disponíveis.
- `docs/consolidation/REGISTRO-DE-FONTES-E-LIMITES.md` — evidências, versões e limites de acesso.
- `docs/architecture/ARQUITETURA-ALVO-E-FRONTEIRAS.md` — contratos e domínios.
- `docs/planning/ROADMAP-MASTER-v3.0.md` — fases F0–F9 e gates.
- `docs/planning/MATRIZ-BACKLOG-38-ITENS.md` — 30 do baseline + 8 propostas.
- `docs/planning/CONTRATOS-E-CRITERIOS-DE-ACEITE.md` — contratos e aceites transversais.
- `docs/planning/DEPENDENCIAS-E-CRITICAL-PATH.md` — ordem de implementação.
- `docs/governance/MANUAL-DE-EXECUCAO-E-DOCUMENTACAO.md` — política Markdown, estados, registros e continuidade.
- `docs/templates/` — relatórios, ADR, handoff, tickets, testes e documentação.
- `prompts/MASTER-EXECUCAO-AUTOMATIZADA-v3.0.md` — prompt executor integral.
- `prompts/START-DOCUMENTACAO-GUIADA.md` — **prompt START solicitado para documentação**.
- `prompts/START-EXECUCAO-GUIADA.md` — start F0 do pacote anterior preservado.
- `prompts/REVISOR-INDEPENDENTE-v3.0.md` — revisão de uma IA IDE distinta.

## Limite de escopo
Esta consolidação utiliza **o histórico visível desta conversa e os arquivos efetivamente disponibilizados nesta sessão**. Não foi possível confirmar a leitura de conversas externas não fornecidas, alterações Git em máquinas remotas ou deploy real. Não declare 'todos os chats da conta' auditados. Nenhum arquivo foi gravado em repositório externo nesta entrega.

## Convenções
- `BASELINE`: uma das 30 funcionalidades escolhidas no backlog v1.0.
- `PROPOSTA`: uma das oito extensões, ainda dependente de aprovação.
- `CONCEITUAL`: contrato descrito, não prova de implementação.
- `VERIFICADO`: somente após evidência de código/execução/testes no workspace real.

**Invariante:** PRESERVAR → IMPLEMENTAR DELTA → TESTAR → EVIDENCIAR → DOCUMENTAR → REVISAR.

## Estado de execução no repositório real (28/11/2026)

O texto acima descreve o pacote de planejamento. A execução no repositório é acompanhada por:

- `docs/engineering/EXECUTION-STATE.md` — estado por fase e delta atual.
- `docs/engineering/SESSION-HANDOFF.md` — continuidade entre sessões.
- `docs/engineering/f1/F1-01-fundacao-p1-a.md` — evidência do delta F1/P1-A.
- `docs/engineering/backlog-v1-f0-diagnostico.md` — F0 aprovado (30 + 8 itens).

F1/P1-A está implementado **localmente**: PostgreSQL 16.16 com 3 migrations aplicadas, seeds sintéticos, BFF em `server/`, RBAC/ABAC executável e auditoria. Firebase está `NOT_CONFIGURED`; não há sessão real, dado real, RLS, guarda na SPA, IA conectada, deploy ou commit. Nenhum item F2–F9 foi declarado operacional.

Comandos: `cmd /c npm test -- --reporter=dot`, `cmd /c npm run typecheck`, `cmd /c npm run build`, `cmd /c npm run migrate`, `cmd /c npm run seed`, `cmd /c npm run dev:api`. Credenciais ficam apenas em `.env` local, ignorado pelo Git.
