# Estado da execução — CULTURALI

**Atualizado em:** 06/12/2026 — **Branch:** `main` — **HEAD:** `fd470b9` — **Commit de baseline:** pendente

| Fase | Estado | Evidência | Próximo gate |
|---|---|---|---|
| F0 — diagnóstico | `CONCLUÍDO` / aprovado | `backlog-v1-f0-diagnostico.md` | — |
| F1 — fundação P1-A | `IMPLEMENTADO LOCALMENTE`, `TESTADO` | `f1/F1-01-fundacao-p1-a.md` | Gate 2 aprovado (06/12/2026); config externa pendente |
| F2 — domínio cultural | `NÃO INICIADO` | — | após Gate 2 |
| F3 — Guia público | `NÃO INICIADO` | — | após F2 |
| F4 — Palco & Fomento real | `NÃO INICIADO` | — | após F2/F3 |
| F5 — evidências/curadoria/CMS | `NÃO INICIADO` | — | após F4 |
| F6 — inteligência | `EM ANDAMENTO (DEMO LOCAL)` | Chiquitinho: upload JPG/PNG/PDF 10MB, repositório local 10 dias, PDF demonstrativo com carimbo culturali.org, auditoria/cofre admin demo | Human Gate / decisão de backend real |
| F7 — grafo/impacto | `NÃO INICIADO` | — | após F6 |
| F8 — homologação | `NÃO INICIADO` | — | após F7 |
| F9 — operação | `NÃO INICIADO` | — | após F8 |

## Delta atual

- **D1 — banco real:** concluído (PostgreSQL 16.16, 3 migrations, seeds idempotentes).
- **D2 — BFF mínimo:** concluído em dev local (health, taxonomias, territórios, sessão, `/me`, `access-check`).
- **D3 — auth/auditoria:** estrutura BFF concluída; Firebase `NOT_CONFIGURED`; auditoria BFF testada. **Novo (01/12/2026):** auditoria local Admin master (hash encadeado, export JSON, guarda UX) e cofre local AES-GCM/PBKDF2 — demonstrativo, sem valor de auth/auditoria de servidor.
- **D4 — RLS/tenant:** não iniciado.
- **D5 — integração SPA→BFF:** não iniciado.
- **D6 — acesso demonstrativo:** concluído em 01/12/2026 (formulário `/login`, sessão em `sessionStorage`, token simbólico e guarda de UX em `/app`). **Não é autenticação real.** Ver `auth/demo-session.md`.
- **D7 — Chiquitinho atendimento demo:** upload JPG/PNG/PDF (máx. 10MB), repositório temporário local IndexedDB (retenção 10 dias, limpeza na abertura), exportação PDF demonstrativa com carimbo "Produzido por culturali.org" (sem ICP-Brasil/cripto). Auditoria local registra upload/export.
- **D8 — Admin master demo:** rotas `/app/admin/auditoria` e `/app/admin/cofre`, perfil por convenção `admin@culturali.org`, guarda `RequireAdminMaster` (UX). Sem RBAC real. Ver `security/SEC-01-auditoria-cofre-demo.md`.
- **D9 — Gate 2 readiness:** `SPECIFIED` em `security/SEC-02-gate2-readiness.md` (atualizado 06/12/2026). Human Gate 2 aprovado pelo usuário (06/12/2026, registro de conversa); configuração externa/implementação **pendente** (Firebase/env/Docker-Postgres/RBAC/RLS/auditoria servidor).
- **D10 — G2-00 baseline/docs:** baseline revalidado em 06/12/2026 (110/110, 27 files, typecheck OK). Criados `docs/engineering/BASELINE.md`, `docs/engineering/BLOCKERS.md`, `docs/engineering/gate-2/WORKING-TREE-REVIEW.md`, `docs/engineering/gate-2/GATE-2-STATUS.md`.
- **D11 — Firebase client skeleton (in-repo, sem segredos):** `src/services/auth/*` + teste + `docs/engineering/auth/firebase-setup.md`; SDK Firebase client **não instalado**; estado `NOT_CONFIGURED/SDK_NOT_INSTALLED`. Prompt master salvo em `prompts/CULTURALI-MASTER-EXECUTION-v5.0.md`. **Mudanças não commitadas.**
- **D13 — Master v6.0 + BLK-008 fail-closed (07/12/2026):** Prompt v6.0 FINAL salvo em prompts/CULTURALI-MASTER-EXECUTION-v6.0.md e no Obsidian. BLK-008 mitigado em codigo: VITE_APP_ENV (local/development/demo/test/staging/production), fallback demo bloqueado em staging/production (fail-closed, sem sessao demo). .env.example atualizado. Validacao: 
pm run typecheck OK; 
pm test -- --reporter=dot **114/114 passed, 27 files** (07/12/2026). **Mudancas nao commitadas.**
- **D12 — Obsidian Knowledge Bridge (OBS-00/01, dry-run):** vault raiz confirmado em `D:\CWFD\Obsidian\CFWD Obisidian` (`.obsidian` presente); subpasta alvo `CulturaLI` vazia na inspeção. Criados `AGENTS.md`, ADR-0015, docs `docs/integrations/obsidian/*`, scripts `scripts/knowledge/*`. Dry-run executado: 60 arquivos `.md` avaliados, 0 escritos no vault. Estrutura mínima + dashboard criados em CulturaLI (pasta estava vazia). **Sem sync apply, sem junção, sem plugins.**

## Verificações correntes

- `npm run typecheck`: OK (06/12/2026, G2-00 baseline revalidado)
- `npm test -- --reporter=dot`: **110/110 passed, 27 files** (06/12/2026, Vitest)
- `npm run build`: OK (01/12/2026, warning de chunk >500kB pré-existente; não rerodado em 06/12/2026)
- Acesso demonstrativo verificado em navegador: redirect, login, reload e logout (01/12/2026).
- Admin master/cofre/auditoria/Chiquitinho: E2E desktop 05/12/2026 OK (login Admin master, auditoria/cofre, upload PNG, análise, PDF exportado, eventos `DOCUMENT_UPLOAD`/`ANALYSIS_EXPORT`, “Integridade verificada”).
- Guarda não-admin: E2E desktop 06/12/2026 OK — `agente@culturali.demo` bloqueado em `/app/admin/auditoria` e `/app/admin/cofre`; 2 eventos `ACCESS_DENIED` registrados.
- **Pendente:** mobile viewport real; inspeção visual interna do PDF.
- Docker: **offline** na checagem 06/12/2026 (`dockerDesktopLinuxEngine` indisponível).
- PostgreSQL: **não revalidado** (depende Docker).
- Firebase: **NOT_CONFIGURED** (client/admin).
- BFF local: não verificado em 06/12/2026.

## Fronteira

Não há sessão real, dado real, publicação, deploy, RLS, guarda de servidor na SPA, IA conectada, auditoria de servidor para eventos de UI, nem cofre/assinatura com validade jurídica. Existe apenas sessão demonstrativa local e controles locais de navegador (audit hash encadeado, AES-GCM/PBKDF2, IndexedDB com expiração). Nenhum item F2–F9 foi declarado produção/verificado em servidor.
