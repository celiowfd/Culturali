# User Guide — Knowledge Bridge

## Dry-run (padrão)
```powershell
powershell -ExecutionPolicy Bypass -File scripts/knowledge/Sync-Obsidian.ps1
```

## Apply (somente após aprovação)
```powershell
powershell -ExecutionPolicy Bypass -File scripts/knowledge/Sync-Obsidian.ps1 -Apply
```

## O que faz
- Lê `E:\GITHUB\Culturali\docs` (`.md`)
- Compara com `D:\CWFD\Obsidian\CFWD Obisidian\CulturaLI\REPOSITORY-DOCS`
- Gera manifesto SHA-256 em `docs/integrations/obsidian/manifests/`
- Não deleta, não sobrescreve conflitos

## Não usar para
- segredos, `.env`, dumps, dados pessoais, uploads privados
