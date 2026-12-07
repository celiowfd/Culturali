# Sync Policy — Obsidian Knowledge Bridge

**Status:** SPECIFIED  
**Data:** 07/12/2026

## Modos

- **DryRun (default):** calcula inventário, hashes, ações propostas; não escreve no destino.
- **Apply:** aplica apenas ações seguras aprovadas (cópia de arquivos novos/atualizados conforme política), sem deletar.

## Regras

1. Git é canônico para docs técnicos.
2. Nunca sobrescrever arquivo de destino modificado sem conflito explícito registrado.
3. Nunca deletar no destino automaticamente.
4. Nunca copiar segredos/dados sensíveis.
5. Toda execução gera manifesto/log.
6. Escopo inicial permitido: `docs/` do repo -> `CulturaLI/REPOSITORY-DOCS/` (ou pasta configurada).

## Conflitos

- Se origem e destino diferem e destino foi alterado após último manifesto: marcar `CONFLICT`, não sobrescrever.
- Resolução manual/revisada antes de apply.

## Manifesto

- JSON com timestamp, origem, destino, modo, arquivos avaliados, ação, hash origem/destino, resultado.
