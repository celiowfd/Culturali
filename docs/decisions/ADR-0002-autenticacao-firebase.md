# ADR-0002 — Autenticação via Firebase Auth (Google Sign-In)

**Status:** Aprovado (Human Gate 1) — implementação adiada (Firebase não configurado)
**Data:** 2026-11-26
**Contexto:** Culturali / Palco & Fomento

## Contexto

Prompt Master v6.0 §7 e Palco & Fomento §12 definem Firebase Authentication com login Google, com validação de ID Token no BFF e persistência de identidade interna no PostgreSQL. Firebase autentica; Culturali autoriza; PostgreSQL persiste.

## Decisão

- Utilizar **Firebase Authentication** com provedor Google.
- Backend (BFF) valida Firebase ID Tokens.
- Vincular `firebase_uid` ao usuário interno no PostgreSQL.
- RBAC + ABAC no backend, nunca apenas no frontend.
- Nenhum papel privilegiado concedido automaticamente.
- E-mail não é identificador primário confiável.
- Configuração de cliente com prefixo `VITE_*` é pública por design; a API Web Key do Firebase pode seguir esse caminho, mas service account e segredos de servidor devem permanecer apenas no BFF.
- A inicialização do BFF deve rejeitar qualquer service account exposta em variável `VITE_*` ou default inseguro conhecido.
- Gov.br avaliado futuramente (não implementado agora).

## Consequências

- Positivas: provedor gerenciado, Google Sign-In padrão, SDK maduro.
- Negativas: dependência de serviço externo; requer credenciais do usuário (pendente).

## Implementação

Adiada até o usuário fornecer projeto Firebase e credenciais. Até lá, a camada de auth permanece como contrato (`contracts/auth-contracts.ts`) + mock de identidade em modo demonstrativo claramente identificado.

## Evidência

- Prompt Master v6.0 §7.
- Palco & Fomento §12.