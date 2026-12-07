# G2-01 — Matriz de Configuracao Externa (Gate 2)

**Data:** 07/12/2026  
**Status:** SPECIFIED / PARTIALLY VERIFIED (local only)  
**Fonte:** inspecao local do repo + comandos (sem segredos)

## Matriz

| SERVICE | REQUIRED | CONFIGURED | HEALTHY | VERIFIED | EVIDENCE | BLOCKER | OWNER | NEXT_ACTION |
|---|---:|---:|---:|---:|---|---|---|---|
| Docker Desktop/Engine | Yes (G2-02) | NOT_VERIFIED | NO | NO | `docker ps` falhou (pipe dockerDesktopLinuxEngine indisponivel, 06/12/2026) | BLK-001 | Human/Local env | Abrir Docker Desktop; revalidar `docker ps`/compose |
| PostgreSQL 16 (local) | Yes (G2-02) | PARTIAL (compose+sql existem) | NO | NO | `server/docker-compose.yml`, migrations/seeds presentes; DB nao revalidado | BLK-001/003 | Human/Local env | Subir container, aplicar migrations/seeds, registrar evidencia |
| Firebase Project | Yes (G2-03/04) | NO | NO | NO | sem env/config real; skeleton NOT_CONFIGURED | BLK-002 | Human/Firebase console | Criar/confirmar projeto, habilitar Google Sign-In |
| Firebase Web SDK config | Yes (G2-03) | NO | NO | NO | `.env.example` tem placeholders; `getFirebaseClientState()` retorna NOT_CONFIGURED | BLK-002 | Human | Preencher VITE_FIREBASE_* localmente (sem commitar) |
| Firebase Admin (BFF) | Yes (G2-04) | NO | NO | NO | `server/auth.mjs`/config aguardam service account; NOT_CONFIGURED | BLK-002/003 | Human | Definir FIREBASE_SERVICE_ACCOUNT_JSON/credencial no BFF (fora do repo) |
| VITE_APP_ENV | Yes (policy) | PARTIAL (code/default) | N/A | YES (code) | `config.ts` + testes 07/12/2026 | - | Dev | Definir `staging`/`production` nos ambientes reais |
| VITE_AUTH_MODE | Yes | PARTIAL (default demo) | YES (demo) | YES (local) | default `demo`; bff so explicito | BLK-002 | Dev/Human | Manter demo ate Firebase+BFF prontos; usar bff apenas com config real |
| VITE_API_BASE_URL | Yes for BFF | NO | NO | NO | vazio por padrao | BLK-003 | Dev/Human | Apontar para BFF do ambiente quando pronto |
| BFF runtime | Yes | PARTIAL (code) | NOT_VERIFIED | PARTIAL (tests) | testes server/app.test.mjs passam; runtime real nao verificado nesta sessao | BLK-003 | Dev | Rodar BFF com env seguro local e validar /api/v1/health |
| Storage/Evidence Vault server-side | Yes (G2-08) | NO | NO | NO | nao implementado | BLK-006 | Dev | Planejar apos G2-04/05/06 |
| CI | Yes (G2-11) | NOT_VERIFIED | NOT_VERIFIED | NO | nao auditado nesta sessao | BLK-007 | Dev | Inspecionar pipelines e gates |
| Staging/Production envs | Yes (G2-13/14) | NO | NO | NO | sem evidencia | BLK-007 | Human/DevOps | Definir quando Gate 2 foundation fechar |

## Limitacoes
- Nenhuma credencial foi lida/criada.
- Nenhum servico externo foi configurado.
- Docker/Firebase/Postgres permanecem bloqueios externos.
