# Acesso demonstrativo — formulário, sessão local e redirecionamento

**Data:** 01/12/2026
**Escopo:** protótipo de UX de acesso ao Palco & Fomento.
**Relação com ADRs:** ADR-0002 (Firebase adiado) e ADR-0007 (autorização executável no BFF).

## Objetivo

Oferecer uma simulação navegável de login — formulário, sessão local, token simbólico e redirecionamento para `/app` — sem implementar autenticação real, sem Firebase e sem alterar o BFF.

## Status

| Dimensão | Estado |
|---|---|
| Formulário de login | `IMPLEMENTED` — `/login` com validação Zod + React Hook Form |
| Sessão local | `IMPLEMENTED` — `sessionStorage`, restrita à aba do navegador |
| Token | `IMPLEMENTED` — identificador `demo_*` sem validade de autenticação |
| Redirecionamento | `IMPLEMENTED` — `/app` sem sessão → `/login?redirect=...`; após login, retorna ao destino interno |
| Logout | `IMPLEMENTED` — botão na Topbar encerra a sessão e volta ao login |
| Autenticação real | `BLOCKED` — Firebase `NOT_CONFIGURED`; BFF sem validação de ID Token |
| Autorização de servidor | `BLOCKED` — RBAC/ABAC executável existe no BFF, mas a SPA não está integrada |
| Testes | `TESTED` — 3 testes dedicados; suíte com 13 arquivos / 60 testes |
| Build | `VERIFIED` local — 01/12/2026 |
| Produção | `NOT PRODUCTION VERIFIED` |

## Arquivos

- `src/app/demo-auth.tsx` — provider, `useDemoAuth`, `RequireDemoSession`, persistência em `sessionStorage`.
- `src/modules/auth/DemoLoginPage.tsx` — formulário, estado de sessão ativa e conteúdo da arquitetura-alvo.
- `src/app/App.tsx` — `/login` público e guarda de UX em `/app`.
- `src/components/layout/Topbar.tsx` — botão “Encerrar sessão demonstrativa”.
- `src/modules/auth/demo-login.test.tsx` — redirecionamento, validação e persistência.
- `src/modules/public/PublicExtraPages.tsx` — textos de privacidade/termos atualizados.
- `src/modules/public/PublicShell.tsx` — nota de rodapé atualizada.

## Fronteira de segurança (importante)

- **Isto não é autenticação.** Nenhuma credencial é verificada; qualquer e-mail válido e senha com 6+ caracteres abre a sessão.
- O token `demo_*` é apenas um identificador local. **Não é JWT, não é assinado, não é aceito pelo BFF e não concede autorização.**
- A senha digitada **não é armazenada** nem enviada. A sessão guarda apenas nome derivado do e-mail, e-mail, token simbólico e data.
- `sessionStorage` é acessível por JavaScript da página; a sessão não resiste a XSS e é apagada ao fechar a aba.
- `RequireDemoSession` é **guarda de UX**, não barreira de segurança. Pode ser contornada no cliente. Conforme ADR-0007, toda decisão real precisa ser revalidada no servidor.
- As mutações do Palco & Fomento continuam demonstrativas e em memória. Nada é persistido em PostgreSQL.
- Não há RLS, isolamento por organização, atribuição administrativa de papéis, auditoria de login ou sessão de servidor.

## Alinhamento com as ADRs

- **ADR-0002:** a implementação real continua adiada até existir projeto Firebase e credenciais. O ADR prevê explicitamente um mock de identidade em modo demonstrativo claramente identificado — é o que esta entrega faz.
- **ADR-0007:** o BFF permanece a única superfície de autorização. A guarda da SPA não substitui RBAC/ABAC e não torna nenhuma operação segura.

## Verificações (01/12/2026)

- `cmd /c npm run typecheck` — OK.
- `cmd /c npm test -- --reporter=dot` — 13 arquivos / 60 testes aprovados.
- `cmd /c npm run build` — OK (avisos pré-existentes de `zod` e chunk > 500 kB).
- Navegador (dev server): `/app` redirecionou para `/login?redirect=%2Fapp`; “Preencher exemplo” + envio abriu `/app`; reload manteve a sessão; logout voltou ao login e limpou o `sessionStorage`; sem erros de console.

## Próximos passos para autenticação real

1. Fornecer projeto Firebase e credenciais de servidor (service account apenas no BFF).
2. Implementar Google Sign-In no cliente e envio do ID Token ao BFF.
3. Validar o token no BFF e derivar identidade interna + papéis (RBAC/ABAC).
4. Persistir `firebase_uid` no PostgreSQL, com RLS/isolamento por organização.
5. Substituir a sessão demonstrativa e remover o token simbólico após teste end-to-end.
