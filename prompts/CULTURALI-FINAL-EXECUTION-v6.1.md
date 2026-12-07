# CULTURALI — FINAL EXECUTION DIRECTIVE v6.1
## CLOSE GATE 2 — REAL FOUNDATION — PRODUCTION DELIVERY

**Projeto:** CULTURALI - Cultural Operating System  
**Repositorio:** `E:\GITHUB\Culturali`  
**Knowledge OS:** `D:\CWFD\Obsidian\CFWD Obisidian\CulturaLI`  
**Data de referencia:** 07/12/2026  
**Branch reportada:** main  
**HEAD reportado:** d5d16b2  
**Executor:** Antigravity / Claude Code / IA IDE  
**Modo:** Autonomous Guided Engineering  
**Principio:** `NO EVIDENCE = NO CLAIM`

---

## 01. ATIVACAO
Retome imediatamente a execucao do CULTURALI a partir do ultimo estado verificavel.

Nao reinicie o projeto. Nao recrie funcionalidades existentes. Nao produza apenas outro planejamento.

Leia os protocolos canonicos:
- `prompts/CULTURALI-MASTER-EXECUTION-v6.0.md`
- `prompts/CULTURALI-SECURITY-OPS-MASTER-v1.0.md`

Integre as diretrizes de ambos, preservando contratos, ADRs, decisoes aprovadas e limites de autorizacao.

Esta diretiva atualiza o baseline e a prioridade operacional.

## 02. BASELINE ATUALIZADO
Considere o relatorio de 07/12/2026:
- Branch main.
- HEAD d5d16b2 (baseline reportado; verificar HEAD real).
- Working tree limpo reportado.
- Typecheck aprovado.
- 117 testes aprovados.
- 27 arquivos de testes.
- Build anterior aprovado, nao reexecutado nesta atualizacao.
- Warning anterior de chunk superior a 500 kB.
- Push nao executado.
- Deploy nao executado.

Arquitetura reportada: React 18, TypeScript, Vite 5, Tailwind 3, React Router 6, React Hook Form, Zod, Vitest, Testing Library, Node ESM BFF.

Superficies: PublicShell em `/`, AppShell em `/app`.

Modulos: Website publico, Palco & Fomento, Dashboard, Jornada, Agenda, Radar, Inscricoes, Portfolio, CMS, Studio, Chiquitinho, Admin.

As funcionalidades demonstrativas nao constituem integracao operacional.

## 03. ESTADO REALITY BOUNDARY
**Implementado e testado localmente, conforme relatorio:** SPA demonstrativa, BFF local, Auth adapter, fail-closed por ambiente para o fluxo BFF, politica RBAC/ABAC em codigo, skeleton Firebase, contratos, ADRs, migrations versionadas, Knowledge Bridge, Security Ops Master.

**Especificado ou parcial:** RLS, tenant isolation, autorizacao completa dos endpoints, Firebase Client/Admin real, PostgreSQL live revalidado, auditoria servidor, Evidence Vault server-side, CI/CD, observabilidade, Hermes conectado.

**Proibido afirmar:** producao operacional, Firebase real autenticando usuarios, PostgreSQL/RLS ativo, retencao server-side garantida, auditoria oficial ativa, conformidade LGPD completa, IA real conectada sem evidencia.

## 04. LEITURA OBRIGATORIA DO ESTADO
Localize e leia: `AGENTS.md`, `README.md`, `docs/engineering/EXECUTION-STATE.md`, `docs/engineering/SESSION-HANDOFF.md`, `docs/engineering/BLOCKERS.md`, `docs/engineering/project-status-report.md`, ADRs pertinentes (0007, 0015), SEC-01, SEC-02, G2-01/G2-05/G2-06, docs/integrations/obsidian/.

Verifique caminhos reais. Nao sobrescreva documentacao canonica.

## 05. RECONCILIACAO DO BASELINE
Execute verificacoes compativeis com o ambiente:
```powershell
git status --short
git branch --show-current
git rev-parse HEAD
git diff --stat
git log -10 --oneline
cmd /c npm run typecheck
cmd /c npm test -- --reporter=dot
cmd /c npm run build
```
Preserve resultados existentes. Nao force numero de testes a permanecer 117. Se houver evolucao, registre novo baseline. Nao executar push/merge/deploy sem autorizacao.

## 06. CONSOLIDACAO DO KNOWLEDGE OS
A integracao Obsidian foi reportada como implementada. Nao reconstruir o Knowledge Bridge.
Inspecione `scripts/knowledge/Sync-Obsidian.ps1`, `docs/decisions/ADR-0015-obsidian-knowledge-bridge.md`, `docs/integrations/obsidian/`, vault `D:\CWFD\Obsidian\CFWD Obisidian\CulturaLI`.
Verifique manifesto SHA-256, dry-run, apply, REPOSITORY-DOCS, dashboard, conflitos, idempotencia. Git permanece fonte canonica. Nao sincronize segredos/tokens/dumps/dados privados.

## 07. BLOQUEIOS PRIORITARIOS
| ID | Situacao reportada |
|---|---|
| BLK-001 | Docker offline/PostgreSQL nao revalidado |
| BLK-002 | Firebase nao configurado |
| BLK-003 | Variaveis de ambiente pendentes |
| BLK-004 | RLS/Tenant pendente |
| BLK-005 | Auditoria servidor pendente |
| BLK-006 | Evidence Vault server-side pendente |
| BLK-007 | CI/producao nao verificados |
| BLK-008 | Fail-closed implementado em codigo (validacao integral pendente) |

BLK-008 so encerra para producao apos verificar: config real do ambiente, selecao explicita de modo demo, ausencia de sessao privilegiada apos indisponibilidade, rejeicao server-side de tokens demonstrativos, testes negativos.

## 08. G2-01 - CONFIGURACAO EXTERNA
Prioridade imediata. Verificar Docker/infra PostgreSQL (version/compose/ps/config). Nao remover volumes. Nao apagar bancos. Preparar checklist humano para Docker, Postgres, Firebase project/auth/google provider, dominios, config client/admin, envs BFF/frontend, secret management. Nao solicitar segredos em chat.

## 09. G2-02 - POSTGRESQL LIVE
Apos ambiente autorizado: confirmar conexao/versao, inspecionar migrations (3 reportadas), historico, seeds, schema, constraints, integridade, transacoes, persistencia, recuperacao. Nao reaplicar indiscriminadamente. Nao aplicar seeds demo em producao.

## 10. G2-03/G2-04 - FIREBASE REAL
Preservar skeletons. Fluxo: Google Sign-In -> Firebase Client -> ID Token -> BFF -> Firebase Admin verification -> internal user -> PostgreSQL -> authorized session context. `firebase_uid` e referencia externa. Nao conceder privilegios por e-mail. Health check nao autentica.
- DEV/DEMO: sessao demo explicitamente autorizada, dados sinteticos, sem acesso privilegiado real.
- STAGING/PRODUCTION: auth real obrigatoria, demo/fallback proibido, token simbolico rejeitado, fail-closed.

## 11. G2-05 - RBAC/ABAC COMPLETO
Nao duplicar `server/authorization.mjs`. Consolidar enforcement por endpoint. Criar matriz Endpoint/Metodo/Recurso/Acao/Policy/Teste. Testes negativos obrigatorios.

## 12. G2-06 - TENANT/RLS
Usar `docs/engineering/gate-2/G2-06-tenant-rls-spec.md`. Classificar entidades, definir policies RLS, contexto por transacao, sem vazamento de pool, sem bypass indevido. Testes com dados sinteticos.

## 13. G2-07 - AUDITORIA SERVER-SIDE
Trilha oficial no BFF/PostgreSQL: identidade verificada, timestamp servidor, request ID, acao, recurso, resultado, contexto organizacional, redacao, controle de acesso, retencao, exportacao autorizada.

## 14. G2-08 - EVIDENCE VAULT REAL
Upload autenticado, tipo efetivo, limite, storage privado, quarentena, antimalware, metadata, proveniencia, SHA-256, controle de acesso, retencao, expiracao, auditoria. IndexedDB nao e cofre operacional.

## 15. G2-09 - SECRET MANAGEMENT
Nao usar cofre demo para segredos reais. Secret Manager/KMS/identidades de servico/rotacao/auditoria conforme infra aprovada. Sem credenciais admin no bundle Vite.

## 16. G2-10 - TESTES E2E
Playwright ou equivalente. Smoke tests: publico, cadastro, login, logout, sessao expirada, admin guard, BFF indisponivel, fail-closed, authz negativa, tenant, upload, PDF, auditoria, CMS, Chiquitinho, mobile, teclado.

## 17. G2-11 - CI/CD
Pipeline compativel: install, typecheck, lint (se aplicavel), unit/contract/integration tests, build, e2e, secret scan, dependency review, artefatos. Sem deploy automatico sem autorizacao.

## 18. SECURITY OPS
Usar `prompts/CULTURALI-SECURITY-OPS-MASTER-v1.0.md`. Integrar por delta. Produzir achados/correcoes/riscos residuais.

## 19. G2-12 - OBSERVABILIDADE
Logs estruturados, request ID, metricas, latencia, erros, health/readiness, DB/Firebase/storage, falhas de authz, alertas, SLOs, runbooks. Sem segredos/PII desnecessaria.

## 20. FECHAMENTO DO GATE 2
Somente com evidencia de: PostgreSQL funcional, persistencia real, Firebase Client/Admin funcional, token verificado, identidade interna, RBAC/ABAC server-side, isolamento tenant, RLS aplicavel, fail-closed, testes negativos. Fechamento da fundacao != liberacao de producao.

## 21. RETOMADA F00-F16
Apos fundacao real: F04 Domain Platform, F05 Website/Guia, F06 Palco & Fomento, F07 Evidence Vault/Curadoria, F08 CMS Studio, F09 Chiquitinho/Hermes, F10 Integracoes, F11 Impact Graph, F12 PWA/Push/Newsletter, F13 Seguranca/Acessibilidade/Qualidade, F14 Staging, F15 Producao autorizada, F16 Operacao.

## 22. DOCUMENTACAO CONTINUA
Atualizar por delta: EXECUTION-STATE, SESSION-HANDOFF, BLOCKERS, EVIDENCE-INDEX, EXECUTION-LOG, REALITY-BOUNDARY, ROADMAP/BACKLOG conforme aplicavel. Sincronizar docs autorizados com Obsidian.

## 23. GOVERNANCA E HUMAN GATES
Automatico: docs, testes locais, correcoes pequenas, refatoracoes reversiveis, preparacao config, relatorios, sync autorizado. Exige autorizacao: migrations destrutivas, dados reais, infra critica, permissoes criticas, segredos externos, custo, push, merge, deploy, producao.

## 24. HOMOLOGACAO E PRODUCAO
Antes de release: revalidar baseline, Firebase, PostgreSQL, BFF, autorizacao, isolamento, auditoria, storage, retencao, seguranca, backup/restauracao, CI, staging, revisao independente, rollback, Go/No-Go. Producao exige autorizacao especifica.

## 25. START IMEDIATO
1. Confirmar repo.
2. Ler v6.0 + Security Ops Master.
3. Ler estado persistido.
4. Confirmar HEAD/working tree.
5. Revalidar testes/build.
6. Verificar bloqueios.
7. G2-01 externo.
8. Fechar BLK-001/002/003 quando houver ambiente.
9. Completar fail-closed/RBAC/RLS/auditoria/vault conforme dependencias.
10. Atualizar docs e sincronizar Obsidian.
11. Continuar.

Se Docker/Firebase indisponivel, documentar impedimentos e avancar deltas independentes.

## 26. CONTRATO FINAL
READ THE REAL STATE. PRESERVE THE SYSTEM. CLOSE THE EXTERNAL BLOCKERS. IMPLEMENT THE REAL FOUNDATION. TEST EVERY CONTRACT. DOCUMENT EVERY DELTA. SYNC THE KNOWLEDGE. CONTINUE FROM THE LAST VERIFIED STATE. SHIP ONLY WHAT IS VERIFIED AND AUTHORIZED.

NO EVIDENCE = NO CLAIM.
