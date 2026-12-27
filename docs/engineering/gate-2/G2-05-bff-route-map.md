# G2-05 — Mapa de Rotas BFF -> Autorizacao

**Data:** 07/12/2026  
**Status:** PARTIAL (cobertura minima; expandir conforme endpoints crescerem)  
**Fonte:** `server/app.mjs`

| Endpoint | Metodo | Auth | Acao RBAC/ABAC | Recurso | Notas |
|---|---|---:|---|---|---|
| `/api/v1/health` | GET | Nao | (public) | - | Health nao autentica; nao expoe segredos |
| `/api/v1/auth/session-context` | POST | Bearer + Firebase verify | (identity bootstrap) | user interno | Cria/resolve identidade interna; papel default VISITANTE |
| `/api/v1/me` | GET | Bearer + contexto interno | (self context) | usuario autenticado | 401 sem token, 403 sem identidade interna |
| `/api/v1/taxonomies` | GET | Nao | `taxonomy:read` (implicito publico) | taxonomias | Leitura publica |
| `/api/v1/taxonomies` | POST | Bearer + contexto interno | `taxonomy:write` | organizacao do registro gravado; se novo, a do ator | GESTOR (propria org)/Admin/SuperAdmin; 201 cria, 200 atualiza; mutacao e auditoria na mesma transacao; deny => 403 + audit `TAXONOMY_WRITE_DENIED` |
| `/api/v1/territories` | GET | Nao | `territory:read` (implicito publico) | territorios | Nao expoe geometria |
| `/api/v1/territories` | POST | Bearer + contexto interno | `territory:write` | organizacao do ator | GESTOR (propria org)/Admin/SuperAdmin; so cria, repetido => 409; mutacao e auditoria na mesma transacao; deny => 403 + audit `TERRITORY_WRITE_DENIED` |
| `/api/v1/access-check` | POST | Bearer + contexto interno | dinamica (`action` no body) | `resource` no body | Gate de decisao; `decideAccess()` fail-closed |

## Gaps
- Endpoints de escrita adicionais (profile/application/curation/cms/audit) ainda nao expostos.
- `access-check` nao deve ser usado pelo frontend como autoridade de seguranca; e util para debug/contrato.
- Quando novos endpoints forem criados, cada um deve declarar acao, policy e teste negativo.
- Escrita validada em PostgreSQL real por `server/postgres.integration.test.mjs`; identidade real depende de G2-04.

## Erros do cliente
`400 INVALID_INPUT` / `INVALID_JSON`, `409 CONFLICT` (registro repetido), `413 PAYLOAD_TOO_LARGE`.
