---
name: "Culturali Palco & Fomento"
description: "Premium Dark Cultural Tech and Apple iOS Glassmorphism design system for Brazilian cultural management, public calls, and artist portfolios."
---

## Overview

Culturali — Palco & Fomento is a Brazilian cultural technology ecosystem that unites artistic heritage with Apple-inspired precision. The interface pairs deep midnight-navy atmospheric surfaces with translucent glass cards, warm Culturali Gold highlights, and subtle neon accents (cyan, violet, electric blue, emerald) to communicate **Culture + Technology + Intelligence + Opportunity + Impact**.

The visual language balances editorial warmth—cinematic Brazilian cultural photography and selective serif accents—with crisp, high-contrast operational clarity for managing shows, tracking public calls (*editais*), organizing applications, and publishing digital portfolios alongside **Chiquitinho**, the friendly cultural AI assistant.

## Colors

The palette is anchored in deep oceanic navy tones (`#051321`, `#0E1B2B`, `#091E32`) rather than flat black, illuminated by organic mesh gradients and warm Culturali Gold (`#C9A65B` / `#F4C66D`). Semantic accents distinguish functional categories and states without overwhelming readability.

- **Midnight & Deep Navy:** Atmospheric canvas and elevated glass surfaces.
- **Culturali Gold & Highlight Gold:** Brand identity, active navigation pills, primary cultural CTAs, and selected states.
- **Ivory & Secondary Text:** High-contrast primary typography (`#F7F3E9`) and calm metadata (`#9AADC0`).
- **Functional Accents:** Violet (`#8B5CF6`) for Radar de Editais and AI orchestration, Electric Blue (`#3B82F6`) for saved opportunities, Cyan (`#00FFFF`) for Chiquitinho and portfolio highlights, Emerald (`#10D9A3`) for confirmed/approved states, and Alert Red (`#FF6384`) for urgent deadlines.

```yaml
colors:
  midnight: "#051321"
  deep-navy: "#0E1B2B"
  dark-blue-surface: "#091E32"
  culturali-gold: "#C9A65B"
  highlight-gold: "#F4C66D"
  ivory: "#F7F3E9"
  secondary-text: "#9AADC0"
  cyan-accent: "#00FFFF"
  electric-blue: "#3B82F6"
  violet-accent: "#8B5CF6"
  emerald-accent: "#10D9A3"
  alert-red: "#FF6384"
  dark:
    surface: "#051321"
    on-surface: "#F7F3E9"
    surface-container: "#0E1B2B"
    on-surface-container: "#F7F3E9"
    surface-container-high: "#091E32"
    on-surface-container-high: "#F7F3E9"
    primary: "#C9A65B"
    on-primary: "#051321"
    secondary: "#8B5CF6"
    on-secondary: "#04101D"
    tertiary: "#00FFFF"
    on-tertiary: "#051321"
    outline: "#9AADC0"
    error: "#FF6384"
    on-error: "#051321"
    success: "#10D9A3"
    on-success: "#051321"
```

## Typography

Modern sans-serif **Plus Jakarta Sans** (inspired by Apple's SF Pro) drives all operational UI, headings, metrics, and navigation with tight headline tracking and comfortable body spacing. **Playfair Display** is reserved exclusively for selected cultural and editorial banners, never operational tables. **Red Hat Mono** supports tabular codes, protocols, and technical metadata.

Icons: Lucide

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 46px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  editorial-lg:
    fontFamily: "Playfair Display"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.25px
  editorial-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 0px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 19px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.3px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.5px
  mono-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop uses a three-zone shell: a fixed `260px` left navigation sidebar, a flexible central workspace with responsive CSS Grid panels, and a `300px` right-hand contextual **Chiquitinho** AI panel (collapsible on tablet). Mobile adopts a dedicated iOS/PWA single-column layout with safe-area padding, horizontally scrollable KPI strips, bottom-sheet modals, and a floating glass bottom navigation bar with 44x44px minimum touch targets. Spacing follows a strict 4px base rhythm.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  section: 40px
```

## Elevation & Depth

Depth is achieved through **restrained Apple-style glassmorphism**: semi-transparent navy surfaces (`rgba(14, 27, 43, 0.72)` to `rgba(9, 30, 50, 0.82)`), `backdrop-filter: blur(16px)`, crisp 1px reflective borders (`rgba(255, 255, 255, 0.10)`), subtle top-edge inner highlights, and deep ambient shadows. Category cards carry a gentle ambient glow matching their semantic accent (gold, violet, pink/red, emerald, cyan) without compromising text legibility.

## Shapes

Generous, approachable rounded corners inspired by iOS 18 and macOS glass panels. Primary cards use `16px`–`20px` radii, hero banners use `24px`, and active navigation items, chips, and primary action buttons use pill or `12px` radii.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp, tactile, and restrained (`150ms`–`250ms`). Desktop cards lift subtly on hover, touch controls provide gentle scale feedback on tap, and progress bars animate smoothly on mount. All animations respect `prefers-reduced-motion: reduce`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  card-hover:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

All interface copy is written in natural, warm, and direct **Brazilian Portuguese (pt-BR)**.
- **Tone:** Encouraging cultural partner—confident, clear, and respectful of Brazilian artistic diversity.
- **Capitalization:** Sentence case for body and descriptions; Title Case for brand/module names and primary headings.
- **CTAs:** Verb-first, outcome-oriented labels (*Novo Evento*, *Explorar Radar*, *Salvar no Meu Funil*, *Gerar Portfólio Agora*).
- **Data Transparency:** Fictional metrics and illustrative *editais* are clearly marked as demonstration content; never imply verified live funding or guaranteed eligibility.
- **Formatting:** Brazilian currency (`R$ 45.000,00`), dates (`24 NOV`, `dd/mm/aaaa`), and 24h time (`20h`, `14h30`) with `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
