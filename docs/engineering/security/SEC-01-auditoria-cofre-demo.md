# Segurança demonstrativa — Auditoria Admin master e Cofre local

**Data:** 01/12/2026  
**Estado:** `IMPLEMENTADO LOCALMENTE` / `TESTADO` (testes unitários) / `BROWSER_VERIFIED` parcial não executado nesta entrega automatizada.  
**Fronteira:** demonstração de interface e persistência local no navegador. **Não é** autenticação real, autorização real, auditoria de servidor, KMS/HSM, cofre corporativo, ICP-Brasil, nem conformidade certificada.

## Objetivo

Adicionar duas superfícies restritas ao perfil **Admin master (demo)**:

1. **Auditoria** — trilha local encadeada por hash de eventos sensíveis.
2. **Cofre de segredos** — armazenamento local cifrado por frase secreta.

## Controle de acesso (demo)

- O perfil Admin master é atribuído pela convenção de e-mail `admin@culturali.org` em `src/app/demo-auth.tsx`.
- `RequireAdminMaster` é guarda de UX apenas (ADR-0007). Tentativas negadas geram evento `ACCESS_DENIED`.
- A autorização executável real permanece no BFF (`server/authorization.mjs`), onde `audit:read` e `identity:manage` já são negados para papéis não-admin.

## Auditoria local

- Módulo: `src/modules/security/audit.ts`
- UI: `src/modules/security/AuditPage.tsx`
- Chave: `localStorage` `culturali.security.audit.v1`
- Limite: 500 eventos; poda mantém âncora de hash.
- Hash: SHA-256 via WebCrypto quando disponível; fallback FNV-1a.
- Integridade: cada evento guarda `prevHash`; verificação recalcula hash do payload.
- Redação: chaves sensíveis (`pass`, `senha`, `secret`, `token`, `credential`, `chave`, `private`, `certificate`) são gravadas como `*_redigido`.
- Mutação exige `reason`: CMS toggle, upload/delete documento, criação/remoção/reset de cofre, etc.
- Exportação: JSON com aviso explícito de fronteira.

### Eventos instrumentados

| Ação | Origem | Status |
|---|---|---|
| `AUTH_SESSION_CONTEXT` / `AUTH_SESSION_END` | `demo-auth.tsx` | Implementado |
| `ACCESS_DENIED` | `RequireAdminMaster` | Implementado |
| `CMS_EDIT` | `CmsAdminPage.tsx` toggle | Implementado |
| `DOCUMENT_UPLOAD` | `ChiquitinhoAssistant.tsx` | Implementado |
| `ANALYSIS_EXPORT` | `ChiquitinhoAssistant.tsx` PDF | Implementado |
| `VAULT_*` | `VaultPage.tsx` | Implementado |
| `AUDIT_EXPORT` / `AUDIT_VERIFY` | `AuditPage.tsx` | Implementado |

## Cofre local

- Cripto: `src/modules/security/vault-crypto.ts` (PBKDF2-SHA256, 210k iterações, salt 16B, AES-256-GCM, IV 12B).
- Repositório: `src/modules/security/vault.ts`
- UI: `src/modules/security/VaultPage.tsx`
- Chave: `localStorage` `culturali.security.vault.v1`
- A frase secreta não é armazenada. A chave derivada fica apenas em memória.
- Bloqueio automático por inatividade: 5 minutos. Recarregar a página exige desbloqueio.
- Sem recuperação de frase, sem backup, sem sync, sem servidor.

## Riscos e limites

- **LocalStorage é inspecionável**: metadados do cofre (rótulo/categoria/datas) e trilha de auditoria são legíveis; valores do cofre são cifrados.
- **XSS anula garantias**: qualquer script no origin pode ler localStorage/sessionStorage.
- **Sem prova legal**: hash local não substitui log assinado em servidor/WORM.
- **Sem RBAC real**: a guarda é de interface; um usuário técnico pode manipular estado local.
- **Sem retenção servidor-side**: documentos do Chiquitinho continuam em IndexedDB local com política demonstrativa.

## Próximos passos (autorizados/gate)

1. Levar auditoria sensível ao BFF/Postgres (`server/audit.mjs` + tabela `audit_event`) com actor autenticado.
2. Aplicar RBAC/ABAC real no BFF e guardas de rota server-side.
3. Mover segredos para gerenciador apropriado (KMS/Secret Manager/Vault) — nunca localStorage para credenciais reais.
4. Adicionar assinatura criptográfica real de artefatos apenas com certificado/chaves e política ICP-Brasil/LGPD aprovadas.
5. Browser-verificar fluxo Admin master, auditoria e cofre em desktop/mobile.
