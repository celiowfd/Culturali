# Security Policy — Obsidian Knowledge Bridge

**Status:** SPECIFIED  
**Data:** 07/12/2026

## Proibido sincronizar

- `.env`, `.env.*` (exceto `.env.example` já público no repo)
- chaves privadas/certificados (`*.pem`, `*.key`, `*.p12`)
- service accounts Firebase / JSON de credenciais
- tokens, cookies, sessões
- dumps de banco, backups com dados reais
- dados pessoais sensíveis/LGPD não autorizados
- uploads privados/evidências reais
- logs não sanitizados
- `.git/`, `node_modules/`, caches

## Controles

- Allowlist de extensões/caminhos para sync de docs (`.md`, `.png`, `.jpg`, `.svg`, `.yml`, `.yaml`, `.json` selecionados) — padrão conservador: `.md` apenas na fase inicial.
- Scanner simples de nome/padrão sensível antes de copiar.
- Dry-run default.
- Sem tarefas agendadas automáticas.
- Sem alteração de Execution Policy global.

## Risco de vault externo

O vault pode ser sincronizado por ferramentas de terceiros. Não colocar segredos ou dados operacionais sensíveis na área espelhada.
