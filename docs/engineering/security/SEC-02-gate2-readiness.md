# SEC-02 - Gate 2 Readiness (Auth real, BFF, RBAC/RLS, Auditoria servidor)

**Status:** `SPECIFIED` (documento de prontidão). **Human Gate 2: aprovado pelo usuário em 06/12/2026 (registro de conversa).** Configuração externa/implementação ainda **NÃO CONFIGURADA / NÃO IMPLEMENTADA / BLOCKED** até evidência (Firebase/env/Docker-Postgres).  
**Atualizado em:** 06/12/2026  
**Escopo:** preparar a transição do demo local para arquitetura-alvo sem alegar produção.

## 1. Objetivo

Definir o checklist técnico e os critérios de evidência para sair do modo demonstrativo local (sessão `sessionStorage`, auditoria/cofre em navegador, convenção Admin master) para controles reais no BFF/PostgreSQL/Firebase, preservando as fronteiras já registradas.

## 2. Fronteira (não alegar)

- Firebase Auth real: **NOT_CONFIGURED** até evidência de configuração fora do repo.
- RBAC/ABAC real: apenas no BFF/servidor; frontend permanece UX.
- Auditoria local (`localStorage`) e cofre local (`localStorage`/IndexedDB/WebCrypto): **demonstrativos**, sem valor legal, sem retenção server-side garantida.
- PDF com carimbo culturali.org: **demonstrativo**, sem ICP-Brasil/assinatura criptográfica/validade jurídica.
- Sem deploy/publicação/produção declarada sem verificação.

## 3. Pré-requisitos (Human Gate 2 / fora do repo)

- [x] Aprovação humana para iniciar Gate 2 (usuário, 06/12/2026; registro de conversa).
- [ ] Projeto Firebase criado/configurado fora do repo (Auth providers, domínios autorizados, usuários de teste controlados).
- [ ] Variáveis de ambiente definidas em ambiente seguro (local/CI), nunca commitadas; `.env.example` atualizado sem segredos.
- [ ] PostgreSQL/Docker revalidado com evidência atual (versão, migrations, seeds, conectividade).
- [ ] Política de dados reais/LGPD revisada antes de carregar dados sensíveis.

## 4. Trilha A - Auth real (Firebase)

**Meta:** sessão real com token verificável pelo BFF.

- [ ] Configurar Firebase Auth (email/senha ou provider aprovado) fora do repo.
- [ ] Frontend: fluxo login/logout/refresh usando SDK Firebase; remover convenção demo como autoridade.
- [ ] BFF: verificação de token (Firebase Admin/ JWKS conforme ADR), endpoint `/me` real, erros 401/403 padronizados.
- [ ] Sessão demo: manter apenas atrás de flag explícita de desenvolvimento (`DEMO_AUTH_ENABLED=true`) default off em ambientes reais.
- [ ] Testes: unit/integration para verificação de token, expiração, logout, rota protegida.
- [ ] Evidência: typecheck/test/build; teste manual com usuário de teste; log/auditoria de AUTH no servidor.

**Critério:** `IMPLEMENTED` + `TESTED` local; `CONFIGURED` só com evidência de ambiente; nunca `PRODUCTION_VERIFIED` sem deploy verificado.

## 5. Trilha B - RBAC/ABAC no BFF

**Meta:** autorização no servidor, alinhada a ADR-0007.

- [ ] Modelo de papéis/permissões no domínio (mínimo: usuário comum, agente, admin master/super admin) persistido no banco.
- [ ] BFF: middleware/policy de autorização por rota/ação/recurso; `access-check` real.
- [ ] Frontend: guards apenas UX (redirect/mensagem), sem confiar em role local.
- [ ] Rotas `/app/admin/auditoria` e `/app/admin/cofre`: exigir permissão server-side.
- [ ] Testes: matriz allow/deny por papel; tentativa de acesso direto (API e UI).
- [ ] Auditoria: registrar `ACCESS_DENIED`/mudanças de permissão no servidor.

## 6. Trilha C - PostgreSQL / RLS / Tenant

**Meta:** isolamento de dados por tenant/usuário no banco (D4).

- [ ] Definir tenant model (organização/projeto/usuário) e colunas de ownership.
- [ ] Habilitar RLS nas tabelas sensíveis; policies mínimas por operação (select/insert/update/delete).
- [ ] Migrations versionadas + rollback documentado.
- [ ] Seeds de teste não sensíveis; sem dados reais.
- [ ] Testes: queries cross-tenant devem falhar; usuário sem permissão não lê/escreve.
- [ ] Evidência: execução migration em ambiente local/CI, resultado de testes de isolamento.

## 7. Trilha D - Auditoria de servidor

**Meta:** trilha confiável para eventos sensíveis (complementa/substitui local).

- [ ] Tabela/event store append-only no Postgres (ou equivalente aprovado) com: ator, ação, recurso, categoria, severidade, timestamp, correlation id, metadata redigida, hash/encadeamento quando aplicável.
- [ ] BFF: registrar AUTH, ACCESS_DENIED, ADMIN, DOCUMENT, SECURITY, CONTENT sensível.
- [ ] Redação: nunca armazenar segredos, senhas, tokens, conteúdo sensível desnecessário.
- [ ] Export/consulta: endpoint admin protegido por RBAC; paginação/filtros.
- [ ] UI: manter visualização, mas fonte passa a ser API; localStorage audit vira apenas fallback dev explícito.
- [ ] Testes: criação de evento, imutabilidade/append-only, redaction, autorização.

## 8. Trilha E - Cofre / documentos / PDF

**Meta:** remover risco de confundir demo com controle real.

- [ ] Cofre: decidir escopo real (secret manager/infra) antes de guardar credenciais reais; não usar cofre local para produção.
- [ ] Uploads: mover para armazenamento server-side com autenticação, autorização, expiração garantida, antivírus/validação e trilha de auditoria.
- [ ] PDF: manter carimbo demonstrativo enquanto não houver assinatura criptográfica auditada; se houver assinatura real, especificar padrão (ex.: ICP-Brasil/PAdES) em ADR separado com evidência.
- [ ] Retenção: job server-side para expiração/remoção; logs de expurgo.
- [ ] LGPD: base legal, minimização, transparência e política de retenção.

## 9. Trilha F - Integração SPA -> BFF (D5)

- [ ] Cliente API com base URL configurável; tratamento 401/403/503.
- [ ] `RequireAuth`/`RequireAdminMaster` consultam sessão real/claims do BFF.
- [ ] Feature flag para modo demo vs real (`VITE_DEMO_MODE`/equivalente) com default seguro.
- [ ] Contratos tipados (Zod/TS) compartilhados ou sincronizados.
- [ ] Testes: mocks de API, estados de erro, loading, vazio, sem permissão.

## 10. Observabilidade e operação

- [ ] Logs estruturados no BFF (sem segredos).
- [ ] Correlation/request id.
- [ ] Health/readiness incluindo dependências críticas (DB, auth config).
- [ ] Alertas mínimos para falhas de auth/auditoria/migrations.

## 11. Critérios de evidência (NO EVIDENCE = NO CLAIM)

| Claim | Evidência mínima |
|---|---|
| SPECIFIED | Doc/ADR/contrato aprovado. |
| IMPLEMENTED | Código + migration/config versionada (sem segredo). |
| TESTED | typecheck + testes automatizados + resultado registrado. |
| CONFIGURED | Variáveis/infra configuradas fora do repo com evidência. |
| HEALTHY | Healthcheck/serviço operacional com evidência. |
| ACTIVE | Uso real observado em ambiente alvo. |
| PRODUCTION_VERIFIED | Smoke/E2E em produção + observabilidade. |

## 12. Sequência sugerida

1. Human Gate 2 + configuração Firebase/Postgres segura.
2. Auth real BFF + SPA.
3. RBAC/ABAC server-side.
4. RLS/tenant + migrations.
5. Auditoria servidor.
6. Upload server-side + retenção + PDF/assinatura (se escopo).
7. Hardening, E2E, observabilidade, gate de produção.

## 13. Riscos

- Confundir demo local com segurança real (mitigar com labels/banners/flags).
- Vazamento de segredo em logs/auditoria/export (mitigar com redaction e testes).
- Drift SPA/BFF (mitigar com contratos compartilhados).
- RLS incompleta (mitigar com testes cross-tenant).
- Dependência de ambiente externo sem evidência (mitigar com checklist CONFIGURED).

## 14. Rollback

- Feature flags para desligar modo real e voltar a demo apenas em dev.
- Migrations com plano de rollback.
- Desabilitar endpoints novos por flag se health falhar.
- Nunca rollback que apague trilha de auditoria append-only; usar eventos corretivos.

## Referências

- `docs/engineering/EXECUTION-STATE.md`
- `docs/engineering/SESSION-HANDOFF.md`
- `docs/engineering/security/SEC-01-auditoria-cofre-demo.md`
- `docs/engineering/auth/demo-session.md`
- ADRs: 0002, 0005, 0007, 0012, 0013 (conforme repositório)
