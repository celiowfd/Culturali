# Continuidade de sessão — CULTURALI

**Última atualização:** 01/12/2026

## Para onde o trabalho foi

F0 foi concluído e aprovado. O usuário optou por **continuar F1/P1-A** em vez de reexecutar o diagnóstico com o pacote v3.0. O pacote `CULTURALI-MASTER-CONSOLIDADO-v3.0` **não foi localizado como ZIP** no repositório nem no diretório temporário; apenas seu texto foi recebido e registrado como referência.

## Estado imediato

- Container `culturali-postgres` ativo, PostgreSQL 16.16, 3 migrations aplicadas.
- `.env` local existe e está fora do Git; nenhuma credencial foi exibida.
- BFF em `server/` executável com `cmd /c npm run dev:api`.
- Firebase Auth `NOT_CONFIGURED`: endpoints protegidos respondem `503`.
- Acesso demonstrativo em `/login`: formulário, sessão em `sessionStorage`, token simbólico e guarda de UX em `/app`. **Não é autenticação real.**
- Laboratório de UI em `/app/lab/dropdown-navigation` (demo isolada).
- 60 testes aprovados, typecheck e build OK (01/12/2026).
- BFF foi encerrado após a verificação; porta 3001 livre.
- PostgreSQL não foi revalidado em 30/11–01/12 (Docker offline em 30/11/2026).

## Primeiros passos na próxima sessão

1. Ler `docs/engineering/EXECUTION-STATE.md` e `docs/engineering/f1/F1-01-fundacao-p1-a.md`.
2. Confirmar o Human Gate 2 antes de qualquer dado real.
3. Se aprovado: configurar Firebase fora do repositório e implementar atribuição interna de papéis.
4. Antes de F2: implementar RLS/tenant e guardas de autorização no BFF para entidades de domínio.
5. RLS e sessão real são pré-requisitos para substituir os arrays demonstrativos da SPA.

## Não fazer sem autorização explícita

- commit/push/deploy;
- publicar Website ou app;
- gravar dado pessoal ou autorização de publicação;
- conectar Hermes/IA real;
- instalar WordPress;
- alterar autenticação ou banco de produção;
- remover `noindex` sem ADR de SEO aprovado.

## Arquivos de referência

- `docs/engineering/backlog-v1-f0-diagnostico.md`
- `docs/engineering/f1/F1-01-fundacao-p1-a.md`
- `docs/decisions/ADR-0014-runtime-bff-node-esm.md`
- `docs/engineering/auth/demo-session.md`
- `migrations/README.md`
