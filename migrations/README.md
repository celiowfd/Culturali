# Migrations versionadas

Ordem canônica: `0001_cms_core.sql` → `0002_ai_curation.sql` → `0003_f1_foundation.sql` → `0004_organization_scope.sql`.

**Estado real em 28/11/2026: `0001` a `0003` APLICADAS no container local `culturali-postgres` (PostgreSQL 16.16).** Registro em `schema_migrations`; nenhuma migration foi alterada após aplicação.

> Os cabeçalhos "ESTADO: NÃO APLICADO" dentro de `0001` e `0002` são históricos e foram preservados para não alterar o SHA-256 dos arquivos já aplicados. A fonte atual de estado é este arquivo e o registro em `schema_migrations`.

> `0004` (26/12/2026) foi validada apenas em banco descartável; falta aplicá-la no container local. Ela falha, sem alterar nada, se houver territórios sem código IBGE repetidos (mesmo nome e UF).

## Como aplicar

```powershell
docker start culturali-postgres
cmd /c npm run migrate
cmd /c npm run seed
```

`scripts/migrate.mjs` exige `DATABASE_URL` via `.env` local (ignorado pelo Git). Para cada arquivo `.sql`:

1. calcula SHA-256;
2. se já registrado e o hash divergir, **falha** — migration aplicada não pode ser editada;
3. se não registrado, aplica em transação e grava `filename`, `sha256` e `applied_at`.

`scripts/seed.mjs` insere apenas dados sintéticos e idempotentes (1 território, 5 termos de taxonomia). Nenhum dado pessoal, autorização pública ou segredo é gravado.

## Evidência de aplicação (28/11/2026)

| Comando | Resultado |
|---|---|
| `node --env-file=.env scripts/migrate.mjs` | `[aplicada] 0001`, `[aplicada] 0002` (27/11), `[aplicada] 0003` (28/11) |
| Segunda execução | `[mantida]` para os três arquivos; nenhuma duplicação |
| `node --env-file=.env scripts/seed.mjs` (2×) | `territórios=1 termos=5` nas duas execuções |
| `SELECT version()` | PostgreSQL 16.16 |
| `SELECT count(*) FROM schema_migrations` | 3 |

## Regras

- JSON de blocos é validado por `src/modules/cms/schemas.ts` antes da gravação; o banco não aceita HTML/JavaScript arbitrário por constraint — isso é responsabilidade do renderer (CMS-03).
- `ai_message.demo` é `true` por padrão: nenhuma mensagem deve ser rotulada como saída de modelo sem execução verificada.
- Testes de integração: defina `TEST_DATABASE_URL` com um usuário que possa criar bancos e roles e rode `npm test`. Sem a variável, eles são pulados; no CI, são obrigatórios.
- Isolamento por `user_id`/`organization_id` é aplicado no BFF (ADR-0007/0014); RLS ainda não foi implementado.
- Nenhuma credencial é versionada. `.env` está protegido por `.gitignore`.
