# BLOCKERS - Culturali

**Atualizado em:** 07/12/2026

| ID | Bloqueio | Impacto | Status | Evidencia | Proximo passo |
|---|---|---|---|---|---|
| BLK-001 | Docker daemon indisponivel | Nao revalida PostgreSQL/migrations/seeds | BLOCKED | `docker ps` falhou (pipe dockerDesktopLinuxEngine) | Abrir Docker Desktop/servico e revalidar `docker compose`/`psql`/migrations |
| BLK-002 | Firebase nao configurado (client+admin) | Sem auth real ponta a ponta | BLOCKED | `.env` ausente de config real; BFF/auth skeleton NOT_CONFIGURED | Configurar Firebase fora do repo; preencher envs seguros |
| BLK-003 | Sem env local seguro validado para BFF/DB | BFF real nao verificavel | BLOCKED | `.env` local nao inspecionado por seguranca; setup externo pendente | Criar `.env` local a partir de `.env.example` (sem commitar) |
| BLK-004 | RLS/tenant nao implementado | Isolamento de dados nao comprovado | NOT STARTED | SEC-02/G2-06 | Implementar apos G2-02/G2-04/G2-05 |
| BLK-005 | Auditoria servidor append-only nao implementada | Trilha oficial ausente | NOT STARTED | SEC-01/SEC-02 | G2-07 |
| BLK-006 | Evidence Vault server-side nao implementado | Upload/retencao real ausente | NOT STARTED | SEC-02 | G2-08 |
| BLK-007 | CI/producao nao verificadas | Sem gate automatizado/deploy | NOT STARTED | baseline | G2-11/G2-13+ |
| BLK-008 | Fallback demo em modo bff nao e fail-closed para staging/prod | Risco de acesso demo indevido se mal configurado | MITIGATED IN CODE (pending env validation) | `resolveAuthMode()` + `config.ts` bloqueiam fallback quando `VITE_APP_ENV=staging|production`; testes adicionados (114/114, 07/12/2026) | Validar em ambiente staging/prod real com envs corretos; confirmar UX de bloqueio |

## Regra

Bloqueio externo nao paralisa tarefas independentes seguras (docs, contratos, testes, codigo in-repo sem segredos).
