# F1-01 — Fundação técnica P1-A (delta executado)

**Data:** 28/11/2026  
**Autorização:** usuário aprovou "Continuar F1/P1-A" em 27/11/2026, preservando o F0 já aprovado.  
**Escopo:** PostgreSQL real, migrations, seeds sintéticos, BFF mínimo, autorização executável, trilha de auditoria, taxonomias e territórios.  
**Fora de escopo:** Firebase real, RLS, guardas na SPA, publicação, IA, deploy e commit.  
**Regra:** NO EVIDENCE = NO CLAIM.

---

## 1. O que mudou no repositório

| Arquivo | Finalidade |
|---|---|
| `migrations/0003_f1_foundation.sql` | `territory`, `taxonomy`, `taxonomy_term`, `app_user`; colunas de correlação/antes-depois em `audit_event`; índices |
| `scripts/migrate.mjs` | aplicador determinístico com `schema_migrations` e checagem de SHA-256 |
| `scripts/seed.mjs` | seeds sintéticos idempotentes |
| `server/app.mjs` | BFF Express: health, sessão, `/me`, taxonomias, territórios, `access-check` |
| `server/auth.mjs` | verificação de ID token Firebase; `NOT_CONFIGURED` sem credenciais |
| `server/authorization.mjs` | RBAC + ABAC executável com os sete papéis do contrato |
| `server/audit.mjs` | emissão de eventos com `reason` obrigatório e redaction |
| `server/store.mjs` | acesso parametrizado a PostgreSQL |
| `server/index.mjs` | processo do BFF |
| `server/*.test.mjs` | 17 testes de autorização e BFF |
| `package.json` | scripts `migrate`, `seed`, `dev:api` |
| `docs/decisions/ADR-0014-runtime-bff-node-esm.md` | decisão de runtime |
| `migrations/README.md` | estado real e evidência de aplicação |

`.env` local foi criado a partir das variáveis do container, está fora do Git e não teve seu conteúdo exibido.

---

## 2. Evidência de execução

### 2.1 Banco e migrations

| Verificação | Resultado |
|---|---|
| `docker ps --filter name=culturali-postgres` | `Up`, porta `5432` publicada |
| `SELECT version()` | PostgreSQL 16.16 |
| `SELECT * FROM app_user` antes da migration | sem relação `app_user` |
| `npm run migrate` (1ª vez) | `[aplicada] 0001`, `[aplicada] 0002`, `[aplicada] 0003` |
| `npm run migrate` (2ª vez) | `[mantida]` para os três; 3 registros |
| `npm run seed` (2×) | `territórios=1 termos=5` em ambas |

### 2.2 BFF real contra banco real

Servidor iniciado em `127.0.0.1:3001` e encerrado ao final da verificação; porta livre confirmada.

| Endpoint | Resultado |
|---|---|
| `GET /api/v1/health` | `200` — `database: connected`, `auth: NOT_CONFIGURED` |
| `GET /api/v1/taxonomies` | `200` — 1 taxonomia sintética, 5 termos ativos |
| `GET /api/v1/territories` | `200` — 1 território sintético, `geometry_json: null` |
| `GET /api/v1/me` sem token | `401 UNAUTHORIZED` |
| `GET /api/v1/me` com token | `503 AUTH_NOT_CONFIGURED` |
| Escrita de auditoria sintética | `1` linha com `trace_id = trace-sintetico` |

### 2.3 Verificações automatizadas

| Comando | Resultado |
|---|---|
| `cmd /c npm run typecheck` | OK |
| `cmd /c npm test -- --reporter=dot` | 11 arquivos, **55 testes aprovados** |
| `cmd /c npm run build` | OK — `dist/index.html` 1,90 kB, CSS 37,68 kB, JS 467,28 kB |

---

## 3. Reality Boundary

| Componente | Ambiente | Estado | Evidência | Limitação |
|---|---|---|---|---|
| PostgreSQL | docker local | `CONFIGURED`, `HEALTHY` | `SELECT version()`, `SELECT 1` via BFF | Não é produção; dado é sintético |
| Migrations | local | `IMPLEMENTED`, `TESTED` | 3 registros em `schema_migrations` | Sem rollback automatizado |
| Seeds | local | `IMPLEMENTED`, `TESTED` | execução dupla sem duplicação | Somente taxonomia/território |
| BFF | local/dev | `IMPLEMENTED`, `TESTED` | endpoints acima + 9 testes de app | Sem deploy, sem TLS, sem rate limit |
| RBAC/ABAC | local | `IMPLEMENTED`, `TESTED` | 8 testes de política + `access-check` | Papel interno não é atribuído por admin ainda |
| Auditoria | local | `IMPLEMENTED`, `TESTED` | insert verificado no banco | Sem retenção/append-only policy |
| Firebase Auth | local | `NOT_CONFIGURED` | `auth=NOT_CONFIGURED` no health | Sem projeto, credenciais ou token real |
| Sessão real | — | `BLOCKED` | 503 em endpoints protegidos | Nenhum login foi executado |
| RLS/tenant no banco | — | `SPECIFIED`, `BLOCKED` | colunas `organization_id` presentes | Isolamento hoje só no BFF |
| SPA consumindo BFF | — | `AUSENTE` | nenhum `fetch` novo no frontend | Website e app continuam em memória |
| Produção | — | `BLOCKED` | sem hosting/pipeline | Nada publicado |

---

## 4. Correções de fronteira preservadas

- Token Firebase **nunca** concede papel: a criação de sessão fixa `VISITANTE`. Papéis elevados exigem decisão interna posterior, ainda não implementada.
- `access-check` devolve decisão, mas não executa mutação: publicação e curadoria continuam exigindo humano.
- Geometria de território não é devolvida em endpoint público.
- Nenhuma credencial, e-mail real ou dado pessoal foi gravado nos seeds.
- Evento de auditoria sintético está marcado como tal e não representa ação de usuário real.

---

## 5. Riscos abertos

| ID | Risco | Estado |
|---|---|---|
| R-F1-01 | Sem Firebase configurado, não há sessão real nem teste end-to-end de login | `BLOCKED` |
| R-F1-02 | Sem RLS, isolamento depende apenas do BFF | `BLOCKED` |
| R-F1-03 | Sem guardas na SPA, mutações locais ainda não passam pelo BFF | `BLOCKED` |
| R-F1-04 | Working tree sujo e sem commit; baseline pode ser perdido | `PENDENTE` |
| R-F1-05 | `npm audit` reporta vulnerabilidades transitivas | `PENDENTE` |
| R-F1-06 | Sem pipeline, TLS ou backup do banco local | `BLOCKED` |

---

## 6. Human Gate 2 — decisões necessárias

1. Aprovar a criação de um projeto Firebase e fornecer credenciais **fora do repositório**.
2. Definir quem pode atribuir papéis elevados (`GESTOR`, `CURADOR`, `EDITOR`, `ADMIN`) e por qual fluxo.
3. Aprovar a política de RLS/tenant no PostgreSQL antes de qualquer dado real.
4. Aprovar a integração da SPA ao BFF (substituir arrays demonstrativos por leitura autorizada).
5. Aprovar o commit de baseline: código, testes, migrations, docs e ADRs — **sem os zips da raiz**.
6. Aprovar infraestrutura de staging, TLS, backup e monitoramento antes de qualquer publicação.

Até essas decisões, **F2 não é iniciado** e nenhuma funcionalidade do backlog é declarada operacional.
