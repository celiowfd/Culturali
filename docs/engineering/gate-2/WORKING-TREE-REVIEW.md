# G2-00 — Working Tree Review

**Data:** 06/12/2026  
**HEAD:** `fd470b9` (`main`)  
**Objetivo:** preservar baseline e classificar mudanças locais antes de commit.

## Mudanças locais (não commitadas)

| Path | Tipo | Classificação | Risco | Ação recomendada |
|---|---|---|---|---|
| `docs/engineering/EXECUTION-STATE.md` | M | Doc estado | baixo | commit atômico docs |
| `docs/engineering/SESSION-HANDOFF.md` | M | Doc handoff | baixo | commit atômico docs |
| `docs/engineering/security/SEC-02-gate2-readiness.md` | M | Doc Gate 2 | baixo | commit atômico docs |
| `docs/engineering/auth/firebase-setup.md` | ?? | Doc setup Firebase | baixo | commit atômico docs |
| `src/app/demo-auth.tsx` | M | Código auth demo + metadata fallback | médio | commit separado após review/test |
| `src/services/api/auth-adapter.ts` | M | Código adapter BFF/fallback | médio | commit separado após review/test |
| `src/services/auth/firebase-client.ts` | ?? | Esqueleto Firebase client (sem SDK) | baixo/médio | commit separado |
| `src/services/auth/firebase-config.ts` | ?? | Config pública Firebase | baixo | commit separado |
| `src/services/auth/firebase-client.test.ts` | ?? | Teste | baixo | commit com código |
| `src/services/auth/index.ts` | ?? | Barrel | baixo | commit com código |
| `prompts/CULTURALI-MASTER-EXECUTION-v5.0.md` | ?? | Prompt master | baixo | commit docs/protocolo |

## Não encontrados no working tree (ok)

- `.env`, `.env.local`, credenciais, service accounts, dumps.
- alterações em `server/` ou migrations.

## Revisão .claude/ECC

- `.claude/` já está versionado (commit `d4b6e49`, 1217 arquivos). Não remover indiscriminadamente.
- Recomendação: tratar como tooling versionado; atualizar só por comando ECC intencional; evitar edição manual.
- `prompts/` pode coexistir; sem conflito.

## Plano de commit (sugestão, requer autorização)

1. `docs: registrar gate 2 aprovado e setup firebase skeleton`
2. `feat(auth): esqueleto firebase client e fallback BFF explícito`
3. (opcional) `chore: prompt master v5.0`

Sem push/merge.
