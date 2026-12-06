# Baseline — G2-00 (verificado)

**Data:** 06/12/2026  
**Status:** VERIFIED (local)  
**Branch:** `main`  
**HEAD verificado:** `fd470b957dab460a8bb3d79394f1998e5dcc97ac` (`fd470b9`)  
**Working tree:** sujo (mudanças locais não commitadas; ver WORKING-TREE-REVIEW)

## Comandos executados

```powershell
git status --short
git branch --show-current
git rev-parse HEAD
docker ps --format "table {{.Names}}\t{{.Status}}"
cmd /c npm run typecheck
cmd /c npm test -- --reporter=dot
```

## Resultados

| Verificação | Resultado | Evidência |
|---|---|---|
| Git branch/HEAD | PASS | `main` @ `fd470b9` |
| Typecheck | PASS | `tsc --noEmit` sem erros |
| Testes | PASS | **27 arquivos / 110 testes aprovados** (Vitest) |
| Build | NOT RE-RUN (build anterior aprovado; warning chunk >500kB conhecido) | EXECUTION-STATE anterior |
| Docker | FAIL/BLOCKED | daemon indisponível (`dockerDesktopLinuxEngine` pipe não encontrado) |
| PostgreSQL | NOT REVALIDATED | depende de Docker/ambiente |
| Firebase | NOT CONFIGURED | sem env/config externa; BFF retorna AUTH_NOT_CONFIGURED |
| BFF real auth | NOT VERIFIED | Firebase Admin não configurado |

## Delta vs baseline reportado (06/12/2026)

- Baseline reportado: 110 testes / 27 arquivos / `main @ fd470b9` — **confirmado**.
- Diferença: working tree contém mudanças não commitadas (esqueleto Firebase client, docs Gate 2, ajuste auth adapter/demo-auth) que mantêm baseline verde.

## Limites

- Sem evidência de staging/produção/CI.
- Sem revalidação Postgres/Firebase.
- Testes são locais; não comprovam integração real externa.
