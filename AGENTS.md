# AGENTS.md — Culturali

## Fonte canônica
- **Git** é fonte canônica para código, contratos, ADRs, testes, docs técnicas e estado de execução.
- **Obsidian** (`D:\CWFD\Obsidian\CFWD Obisidian\CulturaLI`) é camada de conhecimento/navegação; não é fonte canônica de engenharia.

## Antes de agir
1. Ler `docs/engineering/EXECUTION-STATE.md`
2. Ler `docs/engineering/SESSION-HANDOFF.md`
3. Ler `docs/engineering/BLOCKERS.md`
4. Ler docs de gate/segurança relevantes (`docs/engineering/security/SEC-02-gate2-readiness.md`)
5. Verificar `git status` e preservar alterações locais

## Regras
- `NO EVIDENCE = NO CLAIM`.
- Não reiniciar projeto; retomar do último estado verificado.
- Não commitar/push/deploy sem autorização explícita.
- Não expor segredos (`.env`, tokens, service accounts). Não usar credenciais reais em demos.
- Frontend guards são UX; RBAC/ABAC real no BFF/servidor.
- Firebase/RLS/auditoria servidor/Evidence Vault server-side: não alegar configurado/produção sem evidência.
- Prioridade atual: **Gate 2**.

## Knowledge Bridge (Obsidian)
- Sync padrão: **dry-run** (`powershell -ExecutionPolicy Bypass -File scripts/knowledge/Sync-Obsidian.ps1`).
- Não aplicar sync sem aprovação; sem delete; sem sobrescrita silenciosa.
- Nunca sincronizar segredos/dados sensíveis.

## Validação
- `cmd /c npm run typecheck`
- `cmd /c npm test -- --reporter=dot`
