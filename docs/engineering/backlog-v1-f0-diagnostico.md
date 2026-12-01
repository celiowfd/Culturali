# CULTURALI — F0: DIAGNÓSTICO DO BACKLOG TÉCNICO v1.0

**Data:** 27/11/2026  
**Repositório:** `E:\GITHUB\Culturali` · **Branch:** `main` · **HEAD:** `2f730b7`  
**Escopo:** Backlog Técnico Guia, Fomento e Inteligência v1.0 (30 funcionalidades) + 8 extensões, conforme resposta do usuário: diagnóstico **completo**.  
**Execução:** somente F0. Nenhuma alteração de código, dados, credenciais, migrações ou deploy. Nenhum commit.  
**Regra:** **NO EVIDENCE = NO CLAIM**.

---

## 1. Resultado do F0

| Critério de passagem do F0 | Situação |
|---|---|
| Inventário do repositório, stack, rotas, contratos, banco e fontes | `DOCUMENTADO` neste arquivo |
| Inventário do backlog recebido | `DOCUMENTADO`; arquivo `CULTURALI-BACKLOG-TECNICO-v1.0.md` **não localizado no repositório** — texto veio no prompt |
| Mapa de contratos existentes | `DOCUMENTADO` na seção 5 |
| Matriz de dependências e lacunas (30 + 8) | `DOCUMENTADO` na seção 6 |
| Reality Boundary | `DOCUMENTADO` na seção 7 |
| Riscos e plano de implementação por delta | `DOCUMENTADO` nas seções 8 e 9 |
| Revisão/aprovação humana | **`PENDENTE`** — gate humano antes de qualquer alteração estrutural |

**Conclusão do F0:** pronto para revisão. **Não aprovado para F1/P1-A ainda.**

---

## 2. O que foi localizado e o que não foi

### 2.1 Localizado no repositório

| Tipo | Evidência |
|---|---|
| Aplicação React | `src/app/App.tsx`, `src/main.tsx`, `src/app/providers/WorkspaceProvider.tsx` |
| Rotas públicas e operacionais | `/` (17 rotas) e `/app` (6 rotas) |
| Contratos TypeScript | `contracts/agent-contracts.ts`, `authorization-contracts.ts`, `ai-contracts.ts`, `cms-contracts.ts`, `reality-boundary.ts` |
| Schemas Zod | `src/modules/{public,applications,portfolio,cms,ai}/schemas.ts` |
| Migrations SQL | `migrations/0001_cms_core.sql`, `migrations/0002_ai_curation.sql` — **não aplicadas** |
| Auditoria de segurança | `docs/security-audit/` — PDF de 8 páginas, F-03 aberto |
| ADRs | 13 ADRs em `docs/decisions/` |
| Diagnósticos | `initial-assessment.md`, `AI-00`, `CMS-00`, `PUBLIC-00`, `WP-00`, `website-integration-report.md`, `project-status-report.md` |
| Protótipos | `docs/design/prototype-dashboard-ios.html`, `docs/design/stitch/` |
| Assets públicos | `public/assets/brand/` (7 derivados), `manifest.webmanifest`, `robots.txt` |
| Testes | 9 arquivos, 38 testes aprovados em 27/11/2026 |

### 2.2 Não localizado

| Artefato | Impacto |
|---|---|
| `CULTURALI-BACKLOG-TECNICO-v1.0.md` como arquivo versionado | Backlog existe apenas no texto do prompt; não há fonte de verdade versionada |
| `CULTURALI-ARCHITECTURE-MASTER-v4.1.0.md` / v4.0 | Não é possível validar o backlog contra a arquitetura v4.1 além do que foi declarado no prompt |
| `prd.md`, `cloud.md`, blueprint/ADR de origem | Lacuna documental prévia, já registrada em `initial-assessment.md` |
| Firebase configurado, `.env` local, BFF, servidor HTTP próprio | P1-A não pode ser iniciado sem credenciais e aprovação |
| Docker daemon ativo em 27/11 | Migrations não puderam ser aplicadas ou confirmadas |
| Tema WordPress | CMS editorial continua bloqueado (ADR-0012) |
| Master SVG e Manual de Marca v2.0 | Identidade institucional permanece provisória (ADR-0010) |

### 2.3 Fontes externas citadas no prompt

Mapas Culturais, Vem CA, Diversidade Cultural — ES, Desenvolve Cultura — RJ, Prosas, iniciativas de IA e Cultura, Portal Lunetas e o edital `010/P/2025 — APLICATIVOS PARA CULTURA` foram recebidos como **referências declaradas pelo usuário**. Nenhuma foi verificada por rede neste F0. O edital 010/P/2025 foi explicitamente tratado no prompt como **referência histórica**, não como chamada aberta confirmada. Nenhuma afirmação de funcionamento atual, licença de API ou disponibilidade de endpoint é feita aqui.

---

## 3. Stack e fronteiras atuais

- React 18 + TypeScript 5 + Vite 5 + Tailwind 3 + React Router 6 + RHF + Zod + Lucide.
- Estado em memória via `WorkspaceProvider`; nenhum `fetch`, BFF, sessão ou persistência.
- Firebase autentica **na arquitetura-alvo** (ADR-0002); Culturali autoriza **no BFF proposto** (ADR-0007); PostgreSQL persiste **na arquitetura-alvo** (ADR-0003/0008).
- Hoje: nenhum dos três está ativo. Firebase é placeholders em `.env.example`; BFF inexistente; migrations não aplicadas.
- Chiquitinho é agente público apenas como UI + heurística determinística; Hermes é `NOT_CONNECTED`.
- Decisão de curadoria humana é independente, mas ainda não existe workflow executável.
- O domínio **não** possui entidades persistentes compartilhadas entre Guia e Palco & Fomento. Existem apenas tipos locais e arrays demonstrativos.

### 3.1 Regras do backlog confirmadas como válidas para o F0

- P1-A continua prioritária e não deve ser substituída por migração de framework.
- Não duplicar `Opportunity` dentro de `Application`. Hoje `Application.opportunityId?: string` é opcional — **lacuna a corrigir em F1/F4**.
- Estados distintos: `declarado`, `evidenciado`, `curado`, `aprovado`, `publicado`, `integridade verificada`. Hoje há statuses de UI (`Confirmado`, `triagem`, `DRAFT` etc.) e um `evidence: boolean`, sem trilha de estados de domínio.
- `SHA-256 ≠ autenticidade`; `Readiness ≠ Fit Score`. Hoje `CulturalProfileReadinessScore` existe como contrato, e `fit: number` aparece como número demo em `WorkspaceProvider` — **risco de confusão a corrigir**.
- RBAC + ABAC, LGPD, autorização de publicação, auditoria e proteção de mídia são requisitos, não implementações.

---

## 4. Mapa de contratos existentes

| Contrato / artefato | O que cobre | O que não cobre |
|---|---|---|
| `contracts/agent-contracts.ts` | `CulturalAgentProfile`, `CulturalProjectEntity`, `SmartEvidenceUploadPayload`, `CulturalProfileReadinessScore`, `CurationDecisionRecord` | `Agent.kind` individual/coletivo/organização, `owner_id`, membros, `visibility`, versionamento, API |
| `contracts/authorization-contracts.ts` | `Role`, `AuthContext`, `AccessDecision` | Execução, middleware, BFF, sessão, política por recurso |
| `contracts/ai-contracts.ts` | `AgentRegistryEntry`, `AIRun`, `AIResponse`, `AIToolExecution`, `HermesAdapter` | Modelo real, prompt versionado executado, tool policy guard, persistência, avaliação |
| `contracts/cms-contracts.ts` | `CmsPage`, `CmsPageRevision`, `CmsTemplate`, `CmsMedia`, `CmsPublication`, 42 blocos | Renderização pública, editor, sanitização, storage, SEO operacional |
| `contracts/reality-boundary.ts` | `ComponentState`, `RealityBoundaryEntry` | Instâncias preenchidas para os 38 itens do backlog |
| `migrations/0001_cms_core.sql` | `cms_*`, `audit_event` | Domínio cultural (Agent, Project, Event, Opportunity etc.), aplicação da migration |
| `migrations/0002_ai_curation.sql` | `ai_*`, `curation_*`, `publication_request` | RLS/tenant, BFF, execução, aplicação da migration |
| `src/app/providers/WorkspaceProvider.tsx` | `CulturalEvent`, `Opportunity`, `Application`, `Achievement`, `VideoLink` em memória | Persistência, autorização, auditoria, timezone, estados de domínio |
| `src/modules/public/data.ts` | `PublicEvent`, `PublicAgent`, `PublicOpportunity`, `PublicTerritory`, projetos/posts fictícios | Fonte autorizada, projeções públicas aprovadas, proveniência |
| `src/modules/public/utils.ts` | normalização, filtros e calendário determinísticos | Busca server-side, paginação, vazamento de privacidade geográfica |
| `src/modules/{applications,portfolio,cms,ai}/schemas.ts` | validação local de formulários, portfólio, blocos e resposta IA | Persistência, regras de negócio no BFF |

---

## 5. Legenda da matriz

| Símbolo | Significado |
|---|---|
| `UI-DEMO` | Interface demonstrativa existe; sem persistência/autorização. |
| `UI-TESTADA` | `UI-DEMO` com teste automatizado executado. |
| `CONTRATO` | Tipos/schemas presentes; sem runtime operacional. |
| `SQL` | Tabela em migration versionada; migration não aplicada. |
| `AUSENTE` | Não localizado no repositório. |
| `BLOQUEADO` | Depende de BASE-01, BFF, banco, credenciais ou gate humano. |
| `Sim-UI` | Dependência existe só como demonstração. |
| `Parcial` | Dependência existe como contrato/SQL, mas não operacional. |
| `Não` | Dependência ausente. |

**BASE-01 hoje:** `Parcial` — há inventário, migrations e contratos, mas **não há banco real conectado, seeds, BFF executável nem aprovação para F1**. Portanto nenhum ticket F1+ tem dependência de base plenamente atendida.

---

## 6. Matriz de dependências e lacunas — 30 + 8 funcionalidades

### 6.1 Backlog original (30)

| ID | Fase/Prio | Estado atual | Dependências | Lacuna principal |
|---|---|---|---|---|
| AUTH-01 | F1/P0 | `CONTRATO` + `BLOQUEADO` | BASE-01: `Parcial` | Validar ID token no BFF, criar/recuperar identidade interna, 401/403, logout/revogação |
| AUD-01 | F1/P0 | `CONTRATO` + `SQL` + `BLOQUEADO` | BASE-01: `Parcial` | Emissão real de `AuditEvent` com actor/action/before/after/trace_id e redaction |
| TAX-01 | F1/P0 | `UI-DEMO` (constantes) + `BLOQUEADO` | BASE-01: `Parcial` | Árvore versionada, IDs estáveis, bloqueio de exclusão de termo em uso, `GET /taxonomies` |
| TERR-01 | F1/P0 | `UI-DEMO` (strings/arrays) + `BLOQUEADO` | BASE-01: `Parcial` | IBGE/UF normalizados, geometria opcional protegida, busca sem endereço privado |
| AGT-01 | F2/P0 | `CONTRATO` + `UI-DEMO` + `BLOQUEADO` | AUTH/TAX/TERR/AUD: `Parcial`/`Não` | `kind`, `owner_id`, membros, `visibility`, CRUD persistente e proteção contra edição por terceiros |
| ONB-01 | F2/P0 | `UI-TESTADA` + `BLOQUEADO` | AUTH/AGT: `Parcial` | `OnboardingProgress` retomável, fallback sem IA formalmente rotulado, sugestões ≠ fatos |
| SPACE-01 | F2/P0 | `AUSENTE` + `BLOQUEADO` | AGT/TAX/TERR/AUD: `Parcial`/`Não` | Entidade `CulturalSpace`, endereço público separado do privado, paginação e permissões |
| PROJ-01 | F2/P0 | `CONTRATO` + `UI-DEMO` + `BLOQUEADO` | AGT/TAX/AUD: `Parcial` | Projetos independentes do texto do perfil, objetivos/timeline/budget, versões e persistência |
| EVT-01 | F2/P0 | `UI-TESTADA` + `BLOQUEADO` | AGT/SPACE/PROJ/TAX/TERR: `Não`/`Parcial` | Vínculos organizer/space/project, timezone, estados controlados e `publicity` |
| OPP-01 | F2/P0 | `UI-DEMO` + `BLOQUEADO` | TAX/TERR/AUD: `Parcial` | `official_url`, `source_verified_at`, regramento de prazo com timezone, versionamento de retificações |
| PUB-01 | F2/P0 | `CONTRATO` + `SQL` + `UI-DEMO` + `BLOQUEADO` | AGT/PROJ/EVT/SPACE/AUD: `Parcial`/`Não` | Revisão/aprovação/publish permissionadas, preview privado, despublicação, links testados |
| SEARCH-01 | F3/P0 | `UI-TESTADA` + `BLOQUEADO` | PUB/TAX/TERR: `Parcial` | Busca sobre dados publicados via BFF, paginação, estado vazio e projeções sem dados privados |
| MAP-01 | F3/P1 | `AUSENTE` + `BLOQUEADO` | SEARCH/TERR/SPACE/EVT: `Parcial` | Geometrias autorizadas, clustering, alternativa acessível em lista, privacidade geográfica |
| AGENDA-01 | F3/P1 | `UI-TESTADA` + `BLOQUEADO` | EVT/PUB/AUTH: `Parcial` | Mês/semana/lista, DST e eventos que atravessam dias, público só publicados, agenda privada com RBAC/ABAC |
| RADAR-01 | F4/P1 | `UI-TESTADA` + `BLOQUEADO` | OPP/SEARCH/AGT: `Parcial` | Fonte/verificação mostradas, contagem regressiva de prazo real, salvar sem duplicar por usuário |
| APP-01 | F4/P1 | `UI-DEMO` + `BLOQUEADO` | RADAR/PROJ/AUTH/AUD: `Parcial` | `opportunity_id` obrigatório, transições autorizadas, resultado distinto da coluna Kanban, auditoria |
| FORM-01 | F4/P1 | `AUSENTE` + `BLOQUEADO` | OPP/APP: `Parcial` | `FormDefinition` versionado, campos condicionais com validação server-side, rascunho recuperável |
| DOC-01 | F4/P1 | `AUSENTE` + `BLOQUEADO` | APP/FORM: `Parcial` | Checklist por edital específico, estados pendente/enviado/validado, controle de anexos |
| EVID-01 | F5/P1 | `CONTRATO` + `SQL` + `BLOQUEADO` | AUTH/PROJ/EVT/AUD: `Parcial` | Upload autorizado, object storage, hash verificado, URLs temporárias, direitos e visibilidade |
| PORT-01 | F5/P1 | `UI-TESTADA` + `BLOQUEADO` | AGT/PROJ/EVT/EVID/PUB: `Parcial` | Importar evento sem autopublicar, PDF com hyperlinks e tamanho medido, publicação autorizada |
| CUR-01 | F5/P1 | `CONTRATO` + `SQL` + `BLOQUEADO` | AUD/PUB/EVID: `Parcial` | Fila real, atribuição, transições protegidas, segregação IA vs decisão humana, revisão da versão exata |
| EVAL-01 | F5/P1 | `AUSENTE` + `BLOQUEADO` | APP/FORM/DOC/CUR: `Parcial` | Fases configuráveis, parecer rastreável, resultado não inferido do Kanban, recursos/retificações |
| ALERT-01 | F5/P1 | `UI-EXPLICATIVA` + `BLOQUEADO` | RADAR/AGENDA/AUTH: `Parcial` | Opt-in separado push/e-mail, consentimento revogável, job com retentativa, prova de entrega |
| INT-01 | F5/P1 | `AUSENTE` + `BLOQUEADO` | OPP/AGT/SPACE/TERR/AUD: `Parcial` | Conector por fonte autorizada, proveniência, deduplicação, rollback, escopo de exportação e LGPD |
| CMS-01 | F5/P2 | `CONTRATO` + `SQL` + `TESTADO` + `BLOQUEADO` | PUB/AUTH/AUD: `Parcial` | Editor/preview, sanitização, storage, revisão permissionada, renderização/SEO; WordPress só com ADR |
| FIT-01 | F6/P2 | `CONTRATO` + `PESOS` + `TESTADO` + `BLOQUEADO` | RADAR/AGT/PROJ/DOC: `Parcial` | Critérios e pesos versionados com fontes, bloqueios de elegibilidade separados, inconclusivo real |
| AI-01 | F6/P2 | `CONTRATO` + `DEMO` + `TESTADO` + `BLOQUEADO` | FIT/FORM/CUR/INT: `Parcial` | Texto real do edital, fontes rastreáveis, JSON validado em runtime, prompt injection, isolamento |
| GRAPH-01 | F7/P2 | `AUSENTE` + `BLOQUEADO` | AGT/TERR/SPACE/PROJ/EVT/EVID: `Parcial` | Relações versionadas com proveniência/validade/visibilidade e não duplicação de arestas |
| REPORT-01 | F7/P2 | `AUSENTE` + `BLOQUEADO` | GRAPH/EVT/PROJ/AUD: `Parcial` | Indicadores rastreáveis, filtros, agregação sem dados pessoais, exportação reproduzível |
| ACC-01 | F7/P2 | `AUSENTE` + `BLOQUEADO` | APP/PROJ/EVID/EVAL: `Parcial` | Caso de prestação com entregas/despesas/evidências, pendências, versões e exportação auditável |

### 6.2 Extensões completas (8)

| ID | Fase/Prio | Estado atual | Dependências | Lacuna principal |
|---|---|---|---|---|
| ACC-02 — Acessibilidade Cultural | P1 | `AUSENTE` | Guia/Eventos/Espaços: `Parcial` | Campos Libras, audiodescrição, legendas, acessibilidade física/geometria de atendimento e distinção `DECLARED` vs `REVIEWED` |
| ROUTE-01 — Rotas e circuitos culturais | P2 | `AUSENTE` | Territórios/Guia: `Parcial` | Entidade de circuito, ordem, pontos, duração, acessibilidade informada e alternativa em lista |
| HER-01 — Inventário audiovisual do patrimônio | P1 | `DEMO TEMÁTICA` | Evidence Vault/Patrimônio: `Parcial` | Registro de manifestações, mestres, bens e memória com autoria, direitos, consentimento e proveniência |
| DATA-01 — Qualidade e atualização de dados | P1 | `AUSENTE` | Sistema Guia: `Parcial` | `source`, `verified_at`, `last_reviewed`, duplicidades, validade e regra de atualização nos registros públicos |
| OFF-01 — Coleta cultural em campo | P2 | `AUSENTE` + `BLOQUEADO` | PWA/Evidence: `Parcial` | Rascunhos offline, fila de sincronização segura, resolução de conflitos e autenticação no BFF |
| FUND-01 — Gerador de proposta para fomento | P2 | `AUSENTE` | Palco & Fomento: `Parcial` | Objetivos, justificativa, cronograma, orçamento e contrapartidas versionados e vinculados ao edital |
| ACCESS-01 — Diagnóstico de acessibilidade de eventos | P1 | `AUSENTE` | Agenda/Gestor: `Parcial` | Checklist de recursos, responsáveis, barreiras identificadas e informação ao público com verificação |
| SUST-01 — Sustentabilidade do aplicativo | P1 | `AUSENTE` | Operações: `Não` | Responsáveis, manutenção, curadoria contínua, custos, plano de atualização pós-lançamento |

---

## 7. Reality Boundary

| Componente | Ambiente | Estado | Evidência | Limitação |
|---|---|---|---|---|
| Repositório | local | `ACTIVE` | `git log -1` → `2f730b7` | Working tree sujo; sem commit posterior |
| Website público | local/dev | `IMPLEMENTED`, `TESTED`, `CONFIGURED` | 17 rotas, HTTP 200, 38 testes | `noindex`; dados fictícios; não production-verified |
| Palco & Fomento | local/dev | `IMPLEMENTED`, `TESTED` | 5 módulos sob `/app` | Estado em memória |
| Contratos de domínio | local | `SPECIFIED`, `IMPLEMENTED` como tipos | `contracts/*.ts` | Não são runtime nem autorização executável |
| Migrations | arquivo | `SPECIFIED`, `CONFIGURED` | 2 arquivos SQL | **NÃO APLICADAS**; Docker offline em 27/11 |
| PostgreSQL | local dev | `BLOCKED` (hoje) | Evidência `ACTIVE` é de 26/11 | Não há conexão verificada em 27/11 |
| BFF / API `/api/v1` | — | `AUSENTE`, `BLOCKED` | Nenhum servidor localizado | F-03 aberto |
| Firebase Auth | — | `SPECIFIED`, `BLOCKED` | `.env.example` com placeholders | Sem projeto/credenciais/sessão |
| Autorização RBAC/ABAC | — | `SPECIFIED`, `BLOCKED` | `authorization-contracts.ts` | Papéis não executáveis |
| Culturali Studio | local | `IMPLEMENTED` parcial, `TESTED` | 42 blocos + schemas | Sem editor, storage, publicação |
| Chiquitinho/Hermes | local | `IMPLEMENTED` parcial, `TESTED` | adapter `NOT_CONNECTED` | Nenhum modelo conectado |
| Curadoria | — | `CONTRATO` + `SQL`, `BLOCKED` | `curation_*` em migration | Sem workflow executável |
| PWA/Push/Newsletter | local | `CONFIGURED` parcial | manifesto e UI | Sem service worker, envio ou opt-in real |
| SEO | local | `CONFIGURED` | `noindex`, `robots.txt` | Sem SSR/prerender ou política aprovada |
| Deploy/CI | — | `BLOCKED` | Sem Dockerfile/pipeline/hosting | Nada publicado |

---

## 8. Riscos consolidados

| ID | Risco | Severidade | Origem |
|---|---|---|---|
| R-F0-01 | Backlog e arquitetura v4.1 não versionados no repositório | Alta | F0 |
| R-F0-02 | BASE-01 parcial: sem banco real, seeds, BFF ou aprovação para F1 | Alta | F0 / P1-A |
| R-F0-03 | F-03: mutações na SPA sem autorização executável | Alta | Auditoria |
| R-F0-04 | `Application.opportunityId` opcional pode duplicar/acoplar indevidamente Opportunity e candidatura | Alta | Backlog §1 |
| R-F0-05 | `fit: number` demo e `ReadinessScore` podem ser confundidos com Fit Score explicável | Alta | Backlog §1 |
| R-F0-06 | Acessibilidade declarada pelo organizador pode ser apresentada como verificada | Alta | Extensões |
| R-F0-07 | Proveniência ausente em dados públicos e referências externas | Alta | DATA-01 / referências |
| R-F0-08 | Extensões ampliam escopo de 30 para 38 sem aprovação formal de priorização | Média | Resposta do usuário |
| R-F0-09 | Hermes/Fit Score sem fontes rastreáveis podem produzir recomendações infundadas | Alta | F6 |
| R-F0-10 | WordPress/CMS e SEO podem gerar duplicidade de conteúdo sem ADR | Média | ADR-0012/0013 |
| R-F0-11 | Service worker, push e e-mail podem ser declarados ativos apenas por UI | Média | ALERT-01/OFF-01 |
| R-F0-12 | Zips na raiz podem entrar em commit acidental | Média | Working tree |
| R-F0-13 | Sem SSR/prerender, SEO público não pode ser afirmado | Alta | Backlog/ADRs |
| R-F0-14 | `npm audit` prévio: 8 vulnerabilidades transitivas | Média | Relatório de projeto |

---

## 9. Plano de implementação por delta

> Sequência lógica, não estimativa. Cada delta só começa após gate humano e com critérios de aceite próprios.

| Delta | Entrega | Gate / critério de passagem |
|---|---|---|
| **D0 — F0 atual** | Este diagnóstico, mapa de contratos, matriz 30+8, Reality Boundary, riscos | Revisão e aprovação humana do escopo 38 e da precedência P1-A |
| **D1 — BASE-01/P1-A infra** | Docker ativo, `.env` local fora do repo, conexão real, `0001` e `0002` aplicadas, seeds sintéticos idempotentes | `SELECT version()`, ordem das migrations registrada, rollback documentado |
| **D2 — BFF mínimo** | Firebase ID Token validado, `GET /me`, `POST /auth/session-context`, `AuthContext` → `AccessDecision` | 401/403 e acesso cruzado testados; nenhum segredo em `VITE_*` |
| **D3 — AUTH-01/AUD-01** | Identidade interna única por `firebase_uid`, trilha de auditoria em transições críticas | Sem duplicação de UID; eventos sem segredos; testes de integração |
| **D4 — TAX-01/TERR-01** | Taxonomia versionada e territórios normalizados com campos públicos/privados separados | IDs estáveis; exclusão bloqueada; geometria privada não vazada |
| **D5 — AGT-01/ONB-01** | Cadastro individual/coletivo e onboarding retomável com fallback sem IA | Owner/membros testados; sugestões rotuladas; perfil só publicado por fluxo autorizado |
| **D6 — SPACE/PROJ/EVT/OPP/PUB** | Entidades de domínio e publicação controlada | Revisão/aprovação/publish permissionadas; preview privado; despublicação |
| **D7 — SEARCH/AGENDA/MAP** | Guia pesquisável, calendário com timezone e mapa com alternativa em lista | Sem vazamento; DST testado; geometrias autorizadas |
| **D8 — RADAR/APP/FORM/DOC** | Radar, funil Kanban, formulários versionados e checklist documental | `opportunity_id` obrigatório; transições autorizadas; nenhuma expressão arbitrária |
| **D9 — EVID/PORT/CUR/EVAL/ALERT/INT/CMS** | Vault, portfólio, curadoria, avaliação, notificações, integração e CMS editorial | Evidência → revisão → publicação controlada; opt-in granular; proveniência |
| **D10 — FIT/AI** | Fit Score determinístico versionado e integração Hermes | Pesos 25/25/20/20/10 testados; fontes citadas; prompt injection testado; IA não aprova nada |
| **D11 — GRAPH/REPORT/ACC** | Grafo, relatórios territoriais e prestação por evidências | Indicadores reproduzíveis; agregação sem dados pessoais; exportação auditável |
| **D12 — Extensões (8)** | ACC-02, ROUTE-01, HER-01, DATA-01, OFF-01, FUND-01, ACCESS-01, SUST-01 distribuídas nos deltas compatíveis | Cada extensão com contrato, permissão, dado de verificação e teste próprios; `DECLARED ≠ REVIEWED` |

### 9.1 Definition of Ready / Done adotada

- **Ready:** usuário descrito, contrato proposto, dependências verificadas, matriz de permissão, dados e privacidade definidos, plano de teste, rollback quando necessário e ADR aprovado para mudança estrutural.
- **Done:** código revisado, migrations aplicadas no ambiente pretendido, testes pertinentes aprovados, autorização e acessibilidade verificadas, evidência registrada na Reality Boundary, docs/changelog e diff/commit autorizados.

---

## 10. Decisões necessárias no Human Gate 1

1. **Aprovar este F0** como diagnóstico oficial do backlog, com 30 funcionalidades + 8 extensões.
2. **Fornecer/versionar** `CULTURALI-BACKLOG-TECNICO-v1.0.md` e a arquitetura v4.1, se forem fonte de verdade.
3. **Confirmar precedência:** P1-A/BAS-01 antes de qualquer funcionalidade F2+.
4. **Aprovar ordem das extensões:** ACC-02, HER-01, DATA-01, ACCESS-01 e SUST-01 como P1; ROUTE-01, OFF-01 e FUND-01 como P2 — ou reordenar explicitamente.
5. **Aprovar modelo de acessibilidade:** `DECLARED` ≠ `REVIEWED`, com responsável e evidência para cada verificação.
6. **Aprovar contrato de dados públicos** via BFF antes de qualquer Guia público real (ADR-0007/0013).
7. **Aprovar infraestrutura:** Docker, credenciais Firebase fora do repositório, aplicação das migrations e seed sintético.
8. **Aprovar baseline commit** separando código/testes/docs dos zips da raiz. Sem push.

---

## 11. Fronteira de realidade final do F0

**Podemos afirmar:** o backlog foi lido, comparado com o repositório, mapeado item a item e transformado em plano por delta; as lacunas e dependências estão registradas; o F0 aguarda aprovação.

**Não podemos afirmar:** que qualquer um dos 38 itens está implementado, testado em produção, autorizado, persistido, conectado a dados reais, indexado, publicado ou operacional. Migrations não aplicadas e BFF inexistente impedem tais afirmações.

**NO EVIDENCE = NO CLAIM.**
