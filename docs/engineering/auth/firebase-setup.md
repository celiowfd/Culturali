# Firebase Auth — Setup (Gate 2, sem segredos)

**Status:** `SPECIFIED` / guia de configuração. **NÃO CONFIGURADO** neste repo/ambiente.  
**Atualizado em:** 06/12/2026

## Objetivo

Preparar a integração real de autenticação (Firebase Auth + BFF) sem commitar segredos e sem alegar produção.

## Estado atual (evidência local)

- Frontend: `VITE_AUTH_MODE=demo` por padrão; adaptador `demo|bff` com fallback explícito.
- Esqueleto client: `src/services/auth/firebase-config.ts` e `src/services/auth/firebase-client.ts`.
- O pacote SDK client `firebase` **não está instalado**; o esqueleto retorna `SDK_NOT_INSTALLED` quando há config pública.
- BFF: `server/auth.mjs` usa `firebase-admin` e retorna `AUTH_NOT_CONFIGURED` quando não há config de servidor.
- Firebase: **NOT_CONFIGURED**.

## Variáveis (sem valores reais)

### Frontend (públicas, Vite)
Definir em ambiente local/CI seguro (não commitar `.env`):

```env
VITE_AUTH_MODE=bff
VITE_API_BASE_URL=http://localhost:3001
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
```

### Servidor/BFF (secretas)
Definir apenas no ambiente do servidor:

```env
FIREBASE_PROJECT_ID=...
# ou
FIREBASE_SERVICE_ACCOUNT_JSON=... (NUNCA no frontend, NUNCA no git)
```

## Passos de configuração (fora do repo)

1. Criar/selecionar projeto Firebase.
2. Habilitar Authentication (ex.: Email/Password) e definir usuários de teste controlados.
3. Registrar app Web para obter config pública (apiKey/authDomain/projectId).
4. Criar service account para o BFF (segredo fora do repo).
5. Preencher envs locais (`.env` ignorado) e reiniciar Vite/BFF.
6. Validar `/api/v1/health` com `auth: CONFIGURED`.

## Próxima implementação (quando configurado)

- Instalar SDK `firebase` (client) e implementar `getFirebaseIdToken()`/login real em `src/services/auth/firebase-client.ts`.
- Trocar `DemoLoginPage` para fluxo real quando `VITE_AUTH_MODE=bff` e Firebase pronto; manter fallback explícito.
- BFF: validar Bearer token Firebase (`/api/v1/auth/session-context` já existe).
- RBAC/ABAC real no BFF; RLS/tenant no Postgres; auditoria servidor.
- Testes: integração auth real com credenciais de teste em ambiente seguro.

## Não fazer

- Não commitar `.env`, service account, tokens ou chaves privadas.
- Não alegar login real/RBAC real/produção sem evidência.
- Não usar cofre local/auditoria local como controle de produção.
