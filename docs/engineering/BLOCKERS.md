# BLOCKERS — Culturali

**Atualizado em:** 06/12/2026

| ID | Bloqueio | Impacto | Status | Evidência | Próximo passo |
|---|---|---|---|---|---|
| BLK-001 | Docker daemon indisponível | Não revalida PostgreSQL/migrations/seeds | BLOCKED | `docker ps` falhou (pipe dockerDesktopLinuxEngine) | Abrir Docker Desktop/serviço e revalidar `docker compose`/`psql`/migrations |
| BLK-002 | Firebase não configurado (client+admin) | Sem auth real ponta a ponta | BLOCKED | `.env` ausente de config real; BFF/auth skeleton NOT_CONFIGURED | Configurar Firebase fora do repo; preencher envs seguros |
| BLK-003 | Sem env local seguro validado para BFF/DB | BFF real não verificável | BLOCKED | `.env` local não inspecionado por segurança; setup externo pendente | Criar `.env` local a partir de `.env.example` (sem commitar) |
| BLK-004 | RLS/tenant não implementado | Isolamento de dados não comprovado | NOT STARTED | SEC-02/G2-06 | Implementar após G2-02/G2-04/G2-05 |
| BLK-005 | Auditoria servidor append-only não implementada | Trilha oficial ausente | NOT STARTED | SEC-01/SEC-02 | G2-07 |
| BLK-006 | Evidence Vault server-side não implementado | Upload/retensão real ausente | NOT STARTED | SEC-02 | G2-08 |
| BLK-007 | CI/produção não verificadas | Sem gate automatizado/deploy | NOT STARTED | baseline | G2-11/G2-13+ |
| BLK-008 | Fallback demo em modo bff não é fail-closed para staging/prod | Risco de acesso demo indevido se mal configurado | OPEN (risco) | `resolveAuthMode()` retorna fallback demo quando BFF indisponível | Adicionar política por ambiente: staging/prod devem falhar fechado (sem fallback demo) |

## Regra

Bloqueio externo não paralisa tarefas independentes seguras (docs, contratos, testes, código in-repo sem segredos).
