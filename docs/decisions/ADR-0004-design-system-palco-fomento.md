# ADR-0004 — Design System Palco & Fomento (iOS Glass)

**Status:** Aprovado (Human Gate 1)
**Data:** 2026-11-26
**Contexto:** Culturali / Palco & Fomento

## Contexto

Palco & Fomento Master Development Prompt v1.0.0 define o Design System oficial (cores, glassmorphism, fundo, tipografia, geometria, ícones, microinterações) e o layout global (sidebar desktop, tab bar mobile, topbar). O protótipo aprovado foi reproduzido em `docs/design/prototype-dashboard-ios.html`.

## Decisão

Adotar o Design System Palco & Fomento como referência visual da aplicação especializada, com:
- Paleta oficial (navy, gold, ivory, cyan, violet, green, red, backgrounds).
- Glassmorphism controlado (blur 24px saturate 150%).
- Fundo com radiais orgânicos.
- Tipografia SF Pro Display/Segoe UI (fallback), sem dependência exclusiva de fontes proprietárias.
- Lucide Icons stroke-width 1.75.
- Geometria: cards 20px, modais 24px, botões 12–14px, pílula 999px, nav mobile ~28px, inputs 11–12px.
- Tema claro/escuro, safe areas, prefers-reduced-motion, WCAG 2.2 AA.

## Conflito conhecido

Architecture Master v4.0 §31 menciona paleta similar (Navy/Gold/Ivory/Text/Support + Hermes colors) e tipografia Cinzel/Montserrat. O Palco & Fomento spec usa SF Pro/Segoe UI e tokens adicionais (success/warning/error). **Resolução:** Palco & Fomento é aplicação especializada e possui seu próprio Design System (ADR-0004), subordinado à identidade Culturali (paleta base navy/gold). Conflito registrado; não bloqueia implementação.

## Consequências

- Positivas: identidade visual consistente e aprovada; protótipo reproduzido.
- Negativas: dois conjuntos de tokens (Culturali base + Palco & Fomento) a manter alinhados.

## Evidência

- Palco & Fomento Master Development Prompt v1.0.0 §4–§5.
- Protótipo: `docs/design/prototype-dashboard-ios.html`.