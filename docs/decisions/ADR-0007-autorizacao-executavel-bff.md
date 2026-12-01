# ADR-0007 — Autorização executável e BFF

**Status:** Aceito para implementação (Human Gate — sequência autorizada em 27/11/2026)  
**Data:** 27/11/2026  
**Contexto:** Culturali / Palco & Fomento — fecha o achado F-03

## Contexto

`contracts/authorization-contracts.ts:4-17` declara papéis, `AuthContext` e `AccessDecision`, mas nenhum é usado em `src/`. Não há `ProtectedRoute`, middleware, sessão, BFF ou validação de token. A auditoria (`docs/security-audit/`) classificou isso como F-03: qualquer visitante executa mutações na SPA. ADR-0002 aprovou Firebase + validação de ID Token no BFF, mas adiou a implementação.

## Decisão

- Implementar um **BFF** como única superfície para operações privilegiadas (CMS, curadoria, publicação, mídia, dados por organização).
- O BFF valida **Firebase ID Token**, deriva identidade interna e aplica **RBAC + ABAC** em toda rota sensível, usando `AuthContext` e retornando `AccessDecision`.
- **Ocultar botão nunca é autorização.** Frontend pode reforçar UX, mas toda decisão é revalidada no servidor.
- Isolamento obrigatório por `user_id`/`organization_id`/`territory_id` conforme o recurso. Leitura, escrita, exportação e relatórios verificam posse do recurso (proteção contra IDOR).
- Toda ação crítica gera `AUDIT_EVENT` com ator, ação, alvo, versão, horário, motivo e resultado.
- Nenhum papel privilegiado é concedido automaticamente; e-mail não é identificador primário confiável.
- Enquanto o BFF e as credenciais Firebase não estiverem operacionais, as mutações da SPA permanecem **demonstrativas e rotuladas como tal**. Nenhuma funcionalidade será declarada segura ou de produção sem evidência.
- Service account e segredos de servidor ficam apenas no BFF; variáveis `VITE_*` são públicas e nunca contêm segredos. A inicialização do BFF rejeita defaults inseguros conhecidos.
- Publicação de conteúdo sujeito a curadoria não contorna o fluxo de domínio correspondente; aprovação e publicação exigem papéis distintos quando a política exigir segregação.

## Matriz mínima de decisão

| Operação | Regra no BFF |
|---|---|
| Ler rascunho | dono ou papel com escopo (`ADMIN`, `EDITOR`, `CURADOR` no escopo) |
| Criar/atualizar página | `ADMIN` ou `EDITOR` |
| Aprovar revisão | `ADMIN` ou `CURADOR` no escopo; autor não aprova própria submissão |
| Publicar | `ADMIN` ou papel explícito de publicação, após aprovação válida |
| Gerenciar mídia | `ADMIN` ou `EDITOR` com direitos verificados |
| Configurações | somente `ADMIN`/`SUPER_ADMIN` |

## Consequências

- Positivas: fecha F-03, habilita CMS/curadoria com governança, protege contra IDOR e acesso cruzado.
- Negativas: exige credenciais Firebase e ambiente de backend aprovados; até lá, funcionalidades privilegiadas não são operacionais.

## Evidência

- `contracts/authorization-contracts.ts:4-17`.
- `src/app/App.tsx:15-25`, `src/components/layout/Topbar.tsx:34-42`.
- `docs/security-audit/gerar_relatorio.py:146-195` (F-03).
- ADR-0002 (decisão Firebase aprovada, implementação adiada).
