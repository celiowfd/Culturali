# ADR-0015 — Integração Obsidian Knowledge Bridge (CulturaLI)

**Status:** PROPOSED  
**Data:** 07/12/2026  
**Decisores:** Equipe Culturali / agente de engenharia  
**Relacionado:** Master Execution v5.1, SEC-02, G2-00

## Contexto

O projeto precisa de uma base de conhecimento navegável (Obsidian) sem criar segunda fonte canônica. Existe vault Obsidian em `D:\CWFD\Obsidian\CFWD Obisidian` e subpasta alvo `CulturaLI` (vazia na inspeção 07/12/2026).

## Decisão

- **Git é fonte canônica** para código, docs técnicos, ADRs, contratos, testes, estado de execução.
- **Obsidian é camada de conhecimento/navegação** (notas, pesquisa, dashboards, links).
- Estratégia inicial: **Espelhamento controlado (B)** com dry-run, manifesto SHA-256, sem delete, sem sobrescrita silenciosa.
- Junção `mklink /J` (A) fica **adiada** até aprovação explícita e teste de compatibilidade.

## Escopo inicial

- Sync permitido (quando aprovado): `E:\GITHUB\Culturali\docs\` -> `D:\CWFD\Obsidian\CFWD Obisidian\CulturaLI\REPOSITORY-DOCS\`
- Somente `.md` na fase inicial.
- Sem segredos, sem `.git`, sem dados pessoais/sensíveis.

## Consequências

- Positivo: rastreabilidade e navegação sem duplicar canonicidade.
- Negativo: requer rotina de sync/review; risco de drift se apply manual indiscriminado.
- Mitigação: dry-run default, manifestos, política de segurança, revisão.

## Evidência

- `docs/integrations/obsidian/VAULT-INVENTORY.md`
- `docs/integrations/obsidian/VALIDATION-REPORT.md`
- `scripts/knowledge/Sync-Obsidian.ps1` (dry-run executado 07/12/2026)
