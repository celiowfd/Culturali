# CULTURALI — ROADMAP MASTER v3.0: COMEÇO → MEIO → FIM → OPERAÇÃO

**Escopo:** 30 histórias baseline + 8 extensões propostas, todos módulos e superfícies descritos na síntese; faseamento por dependências lógicas (não cronograma fixo). **Gates humanos impedem execução irrestrita.**

## Linha de execução
| Fase | Objetivo | Entregáveis Markdown | Critério objetivo de saída | Human gate |
|---|---|---|---|---|
| F0 | Diagnóstico AS-IS, prioridades, fontes, risco | `docs/engineering/f0/{INVENTARIO,AS-IS-TO-BE,GAP-ANALYSIS,REALITY-BOUNDARY,RISK-REGISTER,PLANO-F1}.md` | Repositório inventariado e pendências confirmadas | **HG-1** aprovação do diagnóstico |
| F1 | P1-A: PostgreSQL, BFF, Firebase Auth, RBAC/ABAC, audit, taxonomia, território | `f1/{DB-PLAN,MIGRATIONS,API-CONTRACTS,AUTHZ-MATRIX,PERSISTENCE-TEST,TEST-REPORT}.md` | Dados reais persistem após restart, APIs autenticadas, acesso cruzado negado | **HG-2** modelo/auth/migration |
| F2 | Agente, organização, onboarding, espaços, projetos, eventos, oportunidades, publicação | `f2/{DOMAIN-CONTRACTS,ONBOARDING-FLOWS,PERMISSIONS,E2E-REPORT}.md` | CRUD autorizado e publicação sem vazamento | Approval em mudanças sensíveis |
| F3 | Guia, busca, mapa, calendário, acessibilidade, páginas públicas | `f3/{SEARCH-GEO-SPEC,AGENDA-CONTRACT,PUBLIC-ROUTES,ACCESSIBILITY-REPORT}.md` | Só PUBLISHED na web, busca e calendário navegáveis, mapa com alternativa textual | Gate de dados públicos |
| F4 | Palco & Fomento, radar, Kanban, formulários, checklist | `f4/{OPPORTUNITY-APPLICATION-CONTRACT,FORM-SCHEMAS,KANBAN-TESTS,OPPORTUNITY-PROVENANCE}.md` | Funil persiste, sem inscrição fictícia, prazos auditáveis | Gate para integrações externas |
| F5 | Evidence Vault, portfólio, curadoria, CMS, notificações, import/export | `f5/{MEDIA-RIGHTS,CURATION-WORKFLOW,CMS-ADR,NOTIFICATIONS-OPTIN,IMPORT-POLICY,E2E-REPORT}.md` | Revisão humana comprovada, mídia privada protegida, consentimento registrado | **HG-2/HG-3** CMS, dados, storage |
| F6 | Chiquitinho/Hermes, Fit Score, análise de editais | `f6/{AGENT-CONTRACT,TOOL-POLICIES,FIT-SCORE-EVAL,AI-EVALUATION,SAFETY-REPORT}.md` | Explicabilidade, escopo, fontes, respostas validadas e comportamento seguro | Gate de fornecedor/modelo |
| F7 | Grafo, relatórios, prestação por evidências | `f7/{ONTOLOGY,REPORTING-DATA-DICTIONARY,ACCOUNTABILITY-CONTRACT,RECONCILIATION-TEST}.md` | Indicadores reproduzíveis e evidências reconciliáveis | Gate publicação de indicadores |
| F8 | Hardening, performance, PWA, QA, staging, release | `f8/{SECURITY-REPORT,LGPD-ASSESSMENT,ACCESSIBILITY,PERFORMANCE,RELEASE-CHECKLIST,ROLLBACK-PLAN}.md` | Gates de qualidade OK e staging validado; prod só por autorização explícita | **HG-4/5** merge e deploy |
| F9 | Operação, suporte, backups, monitoramento, sustentabilidade | `f9/{RUNBOOK,SLO-AND-MONITORING,BACKUP-RESTORE,INCIDENT-PLAYBOOK,MAINTENANCE-PLAN,POST-LAUNCH}.md` | Responsáveis, alarmes, runbooks e recuperação verificados | **HG-6** aceite operacional |

## Marco 0: documentação primeiro
Antes de mudar código, F0 deve criar ou propor um mapa de documentos canônicos, inventário de versões, matriz de funcionalidades e **reality boundary**. Não apagar a documentação já existente. O START-DOCUMENTACAO-GUIADA é o gatilho exclusivo desta etapa quando o usuário desejar só planejamento.

## Ordem recomendada das entregas visíveis
1. Foundation: login e entidade Agent persistente com autorização.
2. Primeira fatia vertical: cadastro → publicação controlada → leitura pública no Guia.
3. Busca + agenda + mapa (somente dados publicados).
4. Radar → Application → checklist/formulários.
5. Evidence Vault + portfólio + curadoria.
6. Site/CMS + newsletter/push com consentimentos e provedores reais.
7. IA segura e explicável, apenas quando fontes/contratos existirem.
8. Graph, reporting e accountability.
9. Homologação/produção autorizada e operação mensurável.

## Track transversal (T0–T8)
**T0** documentação; **T1** segurança/LGPD; **T2** design/identidade; **T3** acessibilidade; **T4** testes/observabilidade; **T5** contratos/API; **T6** operações; **T7** integrações; **T8** dados e proveniência. Cada delta deve registrar o impacto nesses tracks.

## Extensões propostas (não baseline até aprovação)
- `ACC-02` acessibilidade oferta, `ACCESS-01` diagnóstico de evento → F3/F5.
- `HER-01` inventário audiovisual, `DATA-01` qualidade de dados → F5 (metadados considerados desde F2).
- `ROUTE-01` rotas culturais → F7.
- `OFF-01` coleta offline → F8.
- `FUND-01` gerador de propostas → F6.
- `SUST-01` sustentabilidade → F9.

## Controles de execução
- Human Gate não precisa interromper tarefas rotineiras já autorizadas; não é permissão genérica para migração destrutiva, uso de dados reais, merge ou deploy.
- Falha de teste ou ausência de credenciais leva a `BLOCKED` e registro de evidência, nunca a 'concluído'.
- Cada fase só avança com exit criteria e autorização necessários.
- Deploy staging também exige observar política de ambiente; produção exige autorização específica.
