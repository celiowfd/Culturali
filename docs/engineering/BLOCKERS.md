# BLOCKERS - Culturali

**Atualizado em:** 07/12/2026

## Bloqueios ativos

### BLK-001 - Docker indisponivel no ambiente local
- **Status:** BLOCKED
- **Evidencia:** `docker ps` falhou (pipe `dockerDesktopLinuxEngine` indisponivel, 06/12/2026). Revalidacao 07/12/2026: falha identica.
- **Impacto:** impede G2-02 (Postgres live), migrations/seeds/health reais.
- **Acao:** abrir Docker Desktop e revalidar `docker compose`/`psql`.

### BLK-002 - Firebase Auth real nao configurado
- **Status:** BLOCKED (NOT_CONFIGURED)
- **Evidencia:** skeleton client presente (`src/services/auth/*`), mas SDK Firebase client nao instalado e sem env/credenciais. BFF auth reporta NOT_CONFIGURED.
- **Impacto:** impede G2-03/G2-04 (login real, token verificado, `/api/v1/me` autenticado).
- **Acao:** criar projeto Firebase, habilitar Google Sign-In, definir envs BFF/SPA, instalar/configurar SDK client.

### BLK-003 - Variaveis de ambiente BFF/Firebase/DB nao validadas
- **Status:** BLOCKED
- **Evidencia:** `.env.example` atualizado; nenhum ambiente real validado.
- **Impacto:** impede Gate 2 end-to-end.
- **Acao:** preencher env local seguro fora do Git e validar health/auth/db.

### BLK-004 - RLS/tenant nao implementado
- **Status:** SPECIFIED (nao implementado)
- **Evidencia:** `docs/engineering/gate-2/G2-06-tenant-rls-spec.md`; sem policies RLS aplicadas.
- **Impacto:** sem isolamento tenant comprovado.
- **Acao:** implementar apos G2-02/G2-04/G2-05.

### BLK-005 - Auditoria servidor append-only nao implementada
- **Status:** BLOCKED
- **Evidencia:** existe auditoria local demo; trilha server-side ausente.
- **Impacto:** sem trilha oficial para eventos sensiveis.
- **Acao:** implementar apos auth real/BFF/DB.

### BLK-006 - Evidence Vault server-side nao implementado
- **Status:** BLOCKED
- **Evidencia:** upload local demonstrativo apenas.
- **Impacto:** sem retencao server-side, hash/scan/storage real.
- **Acao:** implementar apos fundacao auth+DB+storage.

### BLK-007 - CI/CD e producao nao verificados
- **Status:** BLOCKED
- **Evidencia:** sem evidencia de pipeline/deploy/staging.
- **Impacto:** sem gate automatico/release seguro.
- **Acao:** configurar CI e ambientes quando Gate 2 avancar.

### BLK-008 - Modo demo/BFF ainda pode induzir confusao de seguranca em ambientes reais
- **Status:** MITIGADO EM CODIGO (07/12/2026; validacao em ambiente real pendente)
- **Evidencia:** `src/services/api/config.ts` + `auth-adapter.ts` + `demo-auth.tsx` bloqueiam demo/fallback em `staging/production` via `VITE_APP_ENV` (fail-closed), inclusive quando `VITE_AUTH_MODE=demo` explicito; sessao demo stale e descartada em ambiente estrito. Testes: `config.test.ts` + `auth-adapter.test.ts` (7 casos). Typecheck/build/testes locais OK (119/119, 07/12/2026).
- **Impacto residual:** risco reduzido no codigo; falta validar em staging/producao reais, rejeicao server-side de token demo e configuracao real de Firebase/BFF.
- **Acao:** configurar `VITE_APP_ENV=staging|production`, validar fluxo real sem fallback, confirmar que token demo e rejeitado no BFF e que nao ha sessao privilegiada apos indisponibilidade.

## Regras
- Nao declarar RESOLVED sem evidencia.
- Nao usar credenciais reais em arquivos versionados.
