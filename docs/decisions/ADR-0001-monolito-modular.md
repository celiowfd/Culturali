# ADR-0001 — Monólito Modular como Arquitetura Base

**Status:** Aprovado (Human Gate 1)
**Data:** 2026-11-26
**Contexto:** Culturali / Palco & Fomento
**Decisores:** Product Owner (usuário), Antigravity (executor)

## Contexto

O Prompt Master v6.0 e a Architecture Master v4.0 exigem priorizar um monólito modular bem estruturado, evitando microsserviços, filas, cache distribuído ou serviços adicionais sem necessidade comprovada.

O repositório está vazio; não há código existente a preservar.

## Decisão

Adotar **monólito modular** com separação por módulos de domínio, organização de código conforme Architecture Master v4.0 §24 e Palco & Fomento §11:

```
src/
├── app/            (App.tsx, router, providers)
├── components/     (layout/, ui/)
├── modules/        (dashboard, agenda, radar, applications, portfolio)
├── services/       (api clients, auth, storage)
├── contracts/      (tipos e schemas compartilhados)
├── hooks/
├── styles/
└── tests/
```

Cada módulo segue: `domain/`, `application/`, `infrastructure/`, `presentation/`, `schemas/`, `workflows/`, `tests/` quando aplicável (incremental).

## Consequências

- Positivas: simplicidade operacional, deploy único, contratos tipados compartilhados, evolução incremental.
- Negativas: escala horizontal limitada inicialmente; mitigada por modularização interna e extração futura de serviços se justificado (ADR separado).

## Alternativas consideradas

- Microsserviços: rejeitado por complexidade desproporcional ao estágio.
- Monólito não modular: rejeitado por acoplamento excessivo.

## Evidência

- Prompt Master v6.0 §6, §9.
- Architecture Master v4.0 §24, §47.