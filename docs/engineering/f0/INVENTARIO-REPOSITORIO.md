# INVENTÁRIO DO REPOSITÓRIO — CULTURALI

**FONTE:** árvore real de `E:\GITHUB\Culturali`, Git local e comandos read-only executados em 30/11/2026.  
**DATA:** 30/11/2026  
**ESTADO:** `CONCLUÍDO` para inventário; `PARCIAL` para integrações externas.  
**EVIDÊNCIA:** comandos listados na seção 11.  
**LIMITAÇÃO:** Docker daemon offline nesta data; PostgreSQL e BFF não puderam ser reexecutados.  
**OWNER:** Documentation Lead / Principal Architect (sessão atual).  
**NEXT_ACTION:** aprovar este inventário no HG-1 documental e autorizar o plano F1/P1-A.

---

## 1. Identificação Git

| Item | Valor |
|---|---|
| Raiz | `E:\GITHUB\Culturali` |
| Branch | `main` |
| HEAD | `2f730b7` — `feat: aplica protótipos Stitch e torna módulos operacionais` (26/11/2026) |
| Working tree | **65 entradas não commitadas** |
| Remoto | `origin/main [gone]` segundo o relatório anterior; não houve push |
| Commit de baseline | **PENDENTE** |

O working tree contém código, testes, migrations, docs, ADRs, zips e arquivos do pacote v3.0. Nada foi commitado nesta sessão.

---

## 2. Stack e scripts

**Frontend:** React 18.3.1, TypeScript 5.9.3, Vite 5.4.21, Tailwind 3.4.19, React Router 6.30.6, React Hook Form 7.92, Zod 4.6.7, Lucide 1.81, TanStack Query 5.108.

**Servidor local:** Node.js 26.13.1, Express 5.3, `pg` 8.23, `firebase-admin` 14.5, `drizzle-orm` 0.45 (instalado, ainda sem uso comprovado em runtime).

**Scripts (`package.json`):** `dev`, `build`, `preview`, `lint`, `typecheck`, `test`, `test:watch`, `migrate`, `seed`, `dev:api`.

**Observação:** a presença de uma dependência não prova uso. `drizzle-orm` está instalado, mas o BFF usa `pg` parametrizado e migrations SQL.

---

## 3. Árvore de alto nível

```
Culturali/
├── src/                 # SPA React (Website + Palco & Fomento)
├── contracts/           # contratos TypeScript puros
├── server/              # BFF Express (novo, P1-A)
├── scripts/             # migrate.mjs, seed.mjs
├── migrations/          # 0001, 0002, 0003 + README
├── public/              # assets de marca, manifest, robots
├── docs/
│   ├── decisions/       # ADR-0001..0014
│   ├── engineering/     # diagnósticos, F0, F1, handoff
│   ├── design/          # protótipos e design system Stitch
│   └── security-audit/  # relatório e verificação
├── dist/                # build anterior (não versionado)
├── README.md            # README do pacote v3.0 + estado real
├── ROADMAP-MASTER-v3.0.md
├── MASTER-EXECUCAO-AUTOMATIZADA-v3.0.md
├── START-DOCUMENTACAO-GUIADA.md
├── REVISOR-INDEPENDENTE-v3.0.md
└── zips na raiz        # fora do escopo de commit
```

**Ausentes:** `prd.md`, `cloud.md`, `CULTURALI-ARCHITECTURE-MASTER-v4.0.md`, `v4.1`, `docs/consolidation/`, `docs/planning/`, `docs/architecture/`, `docs/governance/`, `docs/templates/`, `prompts/`.

---

## 4. Rotas da aplicação

**Website público (`PublicShell`):** `/`, `/sobre`, `/como-funciona`, `/agentes`, `/projetos`, `/territorios`, `/guia`, `/agenda`, `/oportunidades`, `/busca`, `/blog`, `/contato`, `/login`, `/cadastro`, `/privacidade`, `/termos`, `/lgpd` — **17 rotas**. Fallback `*` redireciona para `/`.

**Palco & Fomento (`AppShell`):** `/app`, `/app/jornada`, `/app/agenda`, `/app/radar`, `/app/inscricoes`, `/app/portfolio` — **6 rotas**. Fallback `*` redireciona para `/app`.

**Evidência:** `src/app/App.tsx` lido integralmente em 30/11/2026.

---

## 5. Módulos frontend

`src/modules/`: `dashboard`, `agenda`, `radar`, `applications`, `portfolio`, `public`, `ai`, `cms`.  
`src/components/layout/`: `AppShell`, `ContextPanel`, `HeroBanner`, `MobileTabBar`, `Sidebar`, `Topbar`.  
`src/services/`: `hermes` (adapter `NOT_CONNECTED`).

O estado operacional é mantido em memória por `WorkspaceProvider`. Não há `fetch` para BFF na SPA.

---

## 6. Contratos existentes

| Contrato | Conteúdo | Runtime? |
|---|---|---|
| `contracts/agent-contracts.ts` | agente, projeto, evidência, readiness, curadoria | Não |
| `contracts/authorization-contracts.ts` | `Role`, `AuthContext`, `AccessDecision` | Parcial via `server/authorization.mjs` |
| `contracts/ai-contracts.ts` | estados do agente, capacidades, `AIResponse`, Hermes | Não |
| `contracts/cms-contracts.ts` | páginas, revisões, mídia, publicação, 42 blocos | Parcial (schemas/tests) |
| `contracts/reality-boundary.ts` | `ComponentState`, `RealityBoundaryEntry` | Não |

**Lacunas de contrato:** `Agent.kind`, `owner_id`, memberships, `visibility`, `Opportunity` separada de `Application`, estados de domínio (`declarado`, `evidenciado`, `curado`, `aprovado`, `publicado`), acessibilidade `DECLARED/REVIEWED`.

---

## 7. Banco, migrations e BFF

| Item | Estado real |
|---|---|
| `migrations/0001_cms_core.sql` | aplicada em 27/11/2026 no container local |
| `migrations/0002_ai_curation.sql` | aplicada em 27/11/2026 |
| `migrations/0003_f1_foundation.sql` | aplicada em 28/11/2026 |
| `schema_migrations` | 3 registros; checksum SHA-256 |
| Seeds | 1 território sintético, 5 termos; idempotentes |
| `server/` | BFF Express com health, sessão, `/me`, taxonomias, territórios, `access-check` |
| Auditoria | insert real verificado em 28/11/2026 |
| Docker em 30/11/2026 | **OFFLINE** — `npipe` indisponível; porta 5432 fechada |
| Firebase | `NOT_CONFIGURED` |
| RLS/tenant | não implementado |
| SPA→BFF | não integrado |

---

## 8. Documentação e assets

**Documentos existentes:** 13 ADRs + ADR-0014; `initial-assessment.md`; `backlog-v1-f0-diagnostico.md`; `project-status-report.md`; `website-integration-report.md`; `PUBLIC-00`, `WP-00`, `AI-00`, `CMS-00`; `EXECUTION-STATE.md`; `SESSION-HANDOFF.md`; `f1/F1-01-fundacao-p1-a.md`; `security-audit/README.md`.

**Assets:** `public/assets/brand/` com 7 derivados (marca clara, referência, símbolo patrimonial, banners, previews). Manual de Marca v2.0 em PDF **ausente**.

**Design:** `docs/design/prototype-dashboard-ios.html`, `docs/design/palco-jornada-cultural.html`, pacote Stitch em `docs/design/stitch/`.

---

## 9. Integrações e estado

| Integração | Estado | Evidência |
|---|---|---|
| PostgreSQL | `BLOCKED` em 30/11 | Docker offline; última execução 28/11 |
| Firebase Auth | `NOT_CONFIGURED` | `server/auth.mjs`; sem credenciais |
| Hermes | `NOT_CONNECTED` | adapter que lança erro explícito |
| WordPress | `NÃO INSTALADO` | ADR-0012 |
| Newsletter/push | `NÃO IMPLEMENTADO` | UI/explicação apenas |
| PWA | `CONFIGURADO` parcial | manifest; sem service worker |
| Deploy/CI | `AUSENTE` | sem pipeline/hosting |

---

## 10. Testes e verificações desta data

| Comando | Resultado |
|---|---|
| `cmd /c npm run typecheck` | OK |
| `cmd /c npm test -- --reporter=dot` | 11 arquivos, **55 testes aprovados** |
| `docker ps` | falha de conexão com o daemon |
| `Test-NetConnection 127.0.0.1:5432` | `False` |
| `git status --short` | 65 entradas |

O build não foi reexecutado nesta data para não alterar `dist/`; a última execução registrada é de 28/11/2026, com sucesso.

---

## 11. Comandos executados (read-only)

```powershell
git rev-parse --abbrev-ref HEAD
git log -1 --format='%h %ad %s' --date=short
git status --short
docker ps --filter name=culturali-postgres
Test-NetConnection 127.0.0.1 -Port 5432
cmd /c npm run typecheck
cmd /c npm test -- --reporter=dot
```

Nenhum segredo, token ou PII foi impresso.

---

## 12. Limitações

- Não foi possível confirmar o schema atual no banco porque o Docker está offline.
- Não há teste real de login, persistência pós-restart ou cross-tenant nesta data.
- O inventário de integrações externas depende de credenciais e fontes oficiais.
- A árvore pode conter arquivos não rastreados de sessões anteriores; a lista completa está no Git status, não neste documento.
