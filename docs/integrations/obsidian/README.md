# Obsidian Knowledge Bridge — README

**Status:** SPECIFIED / DRY-RUN READY (sem sync aplicada)  
**Data:** 07/12/2026

## Objetivo

Integrar a documentação do Culturali (`E:\GITHUB\Culturali`) com a base Obsidian (`D:\CWFD\Obsidian\CFWD Obisidian\CulturaLI`) como camada de conhecimento, sem transformar o Obsidian em fonte canônica de engenharia.

## Fonte canônica

- **Git (canônico técnico):** código, contratos, ADRs aprovados, migrations, testes, execução, runbooks.
- **Obsidian (conhecimento/contexto):** pesquisa, notas, planejamento, histórico de conversas importadas, mapas.

## Estratégia inicial (segura)

**Espelhamento controlado (dry-run primeiro)** via `scripts/knowledge/Sync-Obsidian.ps1`.
- Default: `-Mode DryRun`
- Aplica só com `-Apply`
- Sem deleção automática
- Sem sobrescrita silenciosa
- Manifesto + hash SHA-256

## Caminhos

- Repo: `E:\GITHUB\Culturali`
- Vault raiz: `D:\CWFD\Obsidian\CFWD Obisidian` (contém `.obsidian`)
- Subpasta alvo: `D:\CWFD\Obsidian\CFWD Obisidian\CulturaLI` (vazia na inspeção 07/12/2026)

## Uso (dry-run)

```powershell
powershell -ExecutionPolicy Bypass -File scripts/knowledge/Sync-Obsidian.ps1
powershell -ExecutionPolicy Bypass -File scripts/knowledge/Sync-Obsidian.ps1 -Mode DryRun
```

Aplicação (somente após aprovação):

```powershell
powershell -ExecutionPolicy Bypass -File scripts/knowledge/Sync-Obsidian.ps1 -Apply
```

## Não sincronizar

`.env*`, chaves, tokens, service accounts, dumps, dados pessoais sensíveis, uploads privados, logs não sanitizados, `.git/`.
