# Knowledge Bridge — Arquitetura

## Componentes
- **Fonte:** `E:\GITHUB\Culturali\docs` (Git)
- **Destino:** `D:\CWFD\Obsidian\CFWD Obisidian\CulturaLI\REPOSITORY-DOCS` (Obsidian)
- **Script:** `scripts/knowledge/Sync-Obsidian.ps1` (dry-run default)
- **Manifestos:** `docs/integrations/obsidian/manifests/` (local, não versionar por padrão)

## Fluxo
1. Inventário/hashes
2. Dry-run + manifesto
3. Revisão
4. Apply (aprovado) — copia apenas novos; conflitos não sobrescritos

## Não é
- banco operacional
- sync bidirecional automático
- mecanismo de segredos
