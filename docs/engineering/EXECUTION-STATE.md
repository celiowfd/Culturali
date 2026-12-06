# Estado da execução — CULTURALI

**Atualizado em:** 05/12/2026 — **Branch:** `main` — **HEAD:** `d4b6e49` — **Commit de baseline:** pendente

| Fase | Estado | Evidência | Próximo gate |
|---|---|---|---|
| F0 — diagnóstico | `CONCLUÍDO` / aprovado | `backlog-v1-f0-diagnostico.md` | — |
| F1 — fundação P1-A | `IMPLEMENTADO LOCALMENTE`, `TESTADO` | `f1/F1-01-fundacao-p1-a.md` | Human Gate 2 |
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
- **D9 — Gate 2 readiness:** `SPECIFIED` em `security/SEC-02-gate2-readiness.md` (05/12/2026). Checklist técnico para auth real/BFF/RBAC/RLS/auditoria servidor; **sem implementação/configuração**.

## Verificações correntes

- `npm run typecheck`: OK (01/12/2026)
- `npm test -- --reporter=dot`: 100/100 (01/12/2026)
- `npm run build`: OK (01/12/2026, warning de chunk >500kB pré-existente)
- Acesso demonstrativo verificado em navegador: redirect, login, reload e logout (01/12/2026).
- Admin master/cofre/auditoria/Chiquitinho: verificação browser E2E desktop em 05/12/2026 — login Admin master, `/app/admin/auditoria` e `/app/admin/cofre` carregaram, upload PNG anexado, análise enviada, PDF exportado (`analise-do-atendimento-chiquitinho-2026-12-05.pdf`, 4560 bytes), eventos `DOCUMENT_UPLOAD`/`ANALYSIS_EXPORT` visíveis na auditoria, “Integridade verificada”. **Mobile viewport e guarda não-admin não verificados por E2E automatizado.**
- BFF local encerrado; porta 3001 livre (28/11/2026).
- PostgreSQL local ativo em 28/11/2026; **não revalidado em 30/11–01/12** (Docker offline em 30/11/2026).

## Fronteira

Não há sessão real, dado real, publicação, deploy, RLS, guarda de servidor na SPA, IA conectada, auditoria de servidor para eventos de UI, nem cofre/assinatura com validade jurídica. Existe apenas sessão demonstrativa local e controles locais de navegador (audit hash encadeado, AES-GCM/PBKDF2, IndexedDB com expiração). Nenhum item F2–F9 foi declarado produção/verificado em servidor.
