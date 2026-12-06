# Continuidade de sessão — CULTURALI

**Última atualização:** 05/12/2026

## Para onde o trabalho foi

F0 foi concluído e aprovado. O usuário optou por **continuar F1/P1-A** em vez de reexecutar o diagnóstico com o pacote v3.0. O pacote `CULTURALI-MASTER-CONSOLIDADO-v3.0` **não foi localizado como ZIP** no repositório nem no diretório temporário; apenas seu texto foi recebido e registrado como referência.

## Estado imediato

- Container `culturali-postgres` ativo, PostgreSQL 16.16, 3 migrations aplicadas (estado 28/11/2026; não revalidado 30/11–05/12).
- `.env` local existe e está fora do Git; nenhuma credencial foi exibida.
- BFF em `server/` executável com `cmd /c npm run dev:api`. Firebase Auth `NOT_CONFIGURED`.
- Acesso demonstrativo em `/login`: sessão `sessionStorage`, token simbólico, guarda UX `/app`. **Não é autenticação real.**
- Chiquitinho: upload JPG/PNG/PDF (máx. 10MB), repositório temporário local IndexedDB (10 dias), exportação PDF demonstrativa com carimbo "Produzido por culturali.org" (sem ICP-Brasil/cripto). Auditoria local registra upload/export.
- Admin master demo: `/app/admin/auditoria` e `/app/admin/cofre` protegidas por `RequireAdminMaster` (UX). Convenção `admin@culturali.org` / `admin-demo-2026`. Auditoria encadeada por hash; cofre AES-256-GCM + PBKDF2-SHA256, chave só em memória.
- 100 testes aprovados, typecheck e build OK (01/12/2026). E2E browser desktop (05/12/2026): login Admin master, auditoria/cofre, upload PNG, análise, export PDF e integridade verificada — OK. **Mobile viewport e guarda não-admin pendentes de verificação manual.**
- Hermes removido do frontend; `src/services/hermes` removido. Contratos Hermes não usados removidos de `contracts/ai-contracts.ts`.
- ECC full instalado em `.claude/` (commit `d4b6e49`). Política recomendada: manter versionado para reprodutibilidade; revisar diffs de hooks/scripts.
- Gate 2 readiness `SPECIFIED`: `docs/engineering/security/SEC-02-gate2-readiness.md`.

## Primeiros passos na próxima sessão

1. Ler `docs/engineering/EXECUTION-STATE.md`, `docs/engineering/security/SEC-01-auditoria-cofre-demo.md` e `docs/engineering/security/SEC-02-gate2-readiness.md`.
2. Validar manualmente mobile/responsivo e guarda não-admin (checklist já fornecido).
3. Confirmar Human Gate 2 antes de qualquer dado real/configuração Firebase.
4. Se aprovado: configurar Firebase fora do repositório e implementar auth real + RBAC no BFF; mover auditoria sensível para BFF/Postgres.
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
