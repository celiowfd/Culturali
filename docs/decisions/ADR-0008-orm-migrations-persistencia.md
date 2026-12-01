# ADR-0008 — ORM, migrations e persistência estrutural

**Status:** Aceito para implementação (Human Gate — sequência autorizada em 27/11/2026)  
**Data:** 27/11/2026  
**Contexto:** Culturali / Palco & Fomento — fecha a pendência de ADR-0003:16

## Contexto

ADR-0003 decidiu PostgreSQL 16 em container local, mas deixou ORM/query builder "a definir via ADR separado" (`:16`). O diagnóstico CMS-00 confirmou que **não existem** `docker-compose.yml`, `*.sql`, `migrations/`, `seeds/`, ORM, repositório ou conexão. Em 27/11 o daemon Docker está offline, então não é possível aplicar migrations agora.

## Decisão

- Adotar **Drizzle ORM** com `drizzle-kit` quando o BFF for bootstrapado: SQL explícito, tipagem TypeScript, migrations versionadas em `migrations/` e ausência de runtime pesado no bundle público.
- Alternativa Prisma fica registrada como não escolhida neste ciclo; qualquer troca exige novo ADR.
- Modelo relacional versionado com `schemaVersion` explícito no JSON de blocos (`content_schema_version`). Mudanças incompatíveis exigem nova versão de schema e migration, nunca mutação silenciosa.
- Seeds sintéticos idempotentes, separados de dados reais; nenhum dado pessoal em seeds.
- Ordem das migrations: núcleo CMS (páginas, revisões, templates, mídia, publicações), IA/curadoria (`AI_*`, `CURATION_*`, `AUDIT_EVENT`) e índices/policies de isolamento quando o BFF existir.
- Nenhuma migration será aplicada a PostgreSQL sem: Docker ativo, `.env` local fora do Git, confirmação de schema atual e aprovação humana explícita.
- A Fase CMS-01 entrega contratos, schemas Zod e arquivos SQL versionados. O esquema Drizzle e a instalação de dependências ficam para o bootstrap do BFF. **Não declara persistência operacional** enquanto a migration não for aplicada e verificada.
- pgvector permanece condicionado a caso de uso real de RAG (ADR-0003:18).

## Consequências

- Positivas: SQL auditável, contratos tipados, evolução versionada, compatibilidade com o monólito modular (ADR-0001).
- Negativas: exige instalação de dependências no BFF e ambiente Docker ativo; até lá, os artefatos são estruturais.

## Evidência

- `docs/decisions/ADR-0003-persistencia-postgresql.md:13-18`.
- `docs/engineering/cms-studio/CMS-00-diagnostico.md` §5 e §10.
- Verificação em 27/11: `docker ps` falhou com `failed to connect to the docker API`.
