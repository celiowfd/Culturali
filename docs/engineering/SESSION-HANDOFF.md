# Continuidade de sessão — CULTURALI

**Última atualização:** 06/12/2026

## Para onde o trabalho foi

F0 foi concluído e aprovado. O usuário optou por **continuar F1/P1-A** em vez de reexecutar o diagnóstico com o pacote v3.0. O pacote `CULTURALI-MASTER-CONSOLIDADO-v3.0` **não foi localizado como ZIP** no repositório nem no diretório temporário; apenas seu texto foi recebido e registrado como referência.

## Estado imediato

- Docker **offline** na checagem 06/12/2026; PostgreSQL 16.16/migrations reportados em 28/11/2026, **não revalidados**.
- `.env` local pode existir fora do Git; nenhuma credencial foi exibida. Firebase Auth **NOT_CONFIGURED**.
- BFF em `server/` executável com `cmd /c npm run dev:api` (não verificado em 06/12/2026).
- Acesso demonstrativo em `/login`: sessão `sessionStorage`, token simbólico, guarda UX `/app`. **Não é autenticação real.**
- Chiquitinho: upload JPG/PNG/PDF (máx. 10MB), repositório temporário local IndexedDB (10 dias), PDF demonstrativo com carimbo "Produzido por culturali.org" (sem ICP-Brasil/cripto). Auditoria local registra upload/export.
- Admin master demo: `/app/admin/auditoria` e `/app/admin/cofre` protegidas por `RequireAdminMaster` (UX). Convenção `admin@culturali.org` / `admin-demo-2026`.
- Baseline revalidado 06/12/2026: **typecheck OK, 110/110 testes, 27 arquivos**.
- E2E desktop 05/12/2026: login admin, auditoria/cofre, upload/análise/PDF/integridade OK. E2E desktop 06/12/2026: guarda não-admin bloqueou auditoria/cofre e registrou `ACCESS_DENIED`.
- ECC full em `.claude/` (commit `d4b6e49`).
- Gate 2 aprovado pelo usuário (06/12/2026, registro de conversa); config externa pendente. Docs G2-00 criados (`BASELINE`, `BLOCKERS`, `gate-2/WORKING-TREE-REVIEW`, `gate-2/GATE-2-STATUS`).
- Esqueleto Firebase client in-repo (`src/services/auth/*`) + guia `docs/engineering/auth/firebase-setup.md`; SDK client `firebase` não instalado.
- Prompt master salvo em `prompts/CULTURALI-MASTER-EXECUTION-v5.0.md`.
- Master v6.0 FINAL salvo em prompts/CULTURALI-MASTER-EXECUTION-v6.0.md e copiado para Obsidian 21 - Prompts Master/ (07/12/2026).
- G2-01 matriz de configuracao externa criada: docs/engineering/gate-2/G2-01-config-matrix.md (factual, sem segredos).
- BLK-008 mitigado em codigo: VITE_APP_ENV + fail-closed em staging/production (esolveAuthMode retorna locked; login nao cria sessao demo). Testes: typecheck OK, 114/114.
- - Obsidian Knowledge Bridge (OBS-00/01) preparado em dry-run: vault raiz `D:\CWFD\Obsidian\CFWD Obisidian`, alvo `CulturaLI` (vazio). Dry-run sync: 60 `.md` avaliados, 0 escritos. Dashboard/estrutura mínima criada em CulturaLI. Scripts/docs/ADR-0015/AGENTS.md criados. **Sem apply/junção/plugins.**

## Primeiros passos na próxima sessão

1. Ler `docs/engineering/EXECUTION-STATE.md`, `docs/engineering/security/SEC-01-auditoria-cofre-demo.md` e `docs/engineering/security/SEC-02-gate2-readiness.md`.
2. Validar manualmente mobile/responsivo e guarda não-admin (checklist já fornecido).
3. Human Gate 2 aprovado (06/12/2026). Pendente: configurar Firebase fora do repositório (env seguro, sem segredos no git) e revalidar Docker/Postgres.
4. Após config externa: implementar auth real + RBAC no BFF; mover auditoria sensível para BFF/Postgres.
5. Antes de F2: implementar RLS/tenant e guardas de autorização no BFF para entidades de domínio (conforme SEC-02).

## Não fazer sem autorização explícita

- commit/push/deploy;
- publicar Website ou app;
- gravar dado pessoal ou autorização de publicação;
- conectar Hermes/IA real;
- instalar WordPress;
- alterar autenticação ou banco de produção;
- remover `noindex` sem ADR de SEO aprovado.

## Arquivos de referência

- `docs/engineering/backlog-v1-f0-diagnostico.md`
- `docs/engineering/f1/F1-01-fundacao-p1-a.md`
- `docs/decisions/ADR-0014-runtime-bff-node-esm.md`
- `docs/engineering/auth/demo-session.md`
- `docs/engineering/security/SEC-01-auditoria-cofre-demo.md`
- `docs/engineering/security/SEC-02-gate2-readiness.md`
- `migrations/README.md`
