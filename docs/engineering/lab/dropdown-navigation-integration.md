# Integração — DropdownNavigation (laboratório de UI)

Data: 01/12/2026
Escopo aprovado: **A — demo isolada**, sem substituir fluxos existentes.
Rota: `/app/lab/dropdown-navigation`.

## Status

| Dimensão | Estado |
|---|---|
| `SPECIFIED` | Sim — componente de navegação em cascata com submenus, hover/clique/teclado e tabs animadas |
| `IMPLEMENTED` | Sim — componente e página de laboratório criados |
| `TESTED` | Sim — 2 testes novos; suíte completa com 12 arquivos / 57 testes |
| `VERIFIED` (local) | Sim — `typecheck`, testes e `build` concluídos em 01/12/2026 |
| `PRODUCTION_VERIFIED` | Não |
| Commit/push/deploy | Não realizados |

## Arquivos

- `src/components/ui/dropdown-navigation.tsx` — componente reutilizável.
- `src/components/ui/dropdown-navigation.test.tsx` — testes de interação.
- `src/modules/lab/DropdownNavigationLabPage.tsx` — demo isolada (navegação + tabs).
- `src/app/App.tsx` — rota `lab/dropdown-navigation` sob `/app`.
- `package.json` / `package-lock.json` — dependência `framer-motion` (`^14.14.0`).

## Adaptações em relação ao código recebido

- Nome corrigido de `dorpdown-navigation.tsx` para `dropdown-navigation.tsx`.
- Tipos corrigidos: `navItems: NavItem[]` (o original tipava um único item).
- Removido o wrapper `main` com `min-h-screen`; o componente aceita `className` e se integra ao layout.
- Tokens shadcn (`bg-background`, `text-muted-foreground`, `border-border`, `bg-primary`, etc.) mapeados para tokens Culturali (`deep-navy`, `muted`, `ivory`, `gold`, `glass-strong`), sem alterar o tema global.
- `layoutId` isolado por instância com `useId`, evitando colisão entre navegação e tabs.
- Acessibilidade: `aria-haspopup`, `aria-expanded`, `aria-controls`, `role="menu/menuitem"`, fechamento por `Escape`, clique externo e perda de foco.
- Abertura por hover apenas para `pointerType === 'mouse'`, preservando o toque.
- Demo consolidada em uma página (o `demo.tsx` separado não foi criado para evitar arquivo morto).

## Verificações (01/12/2026)

- `cmd /c npm run typecheck` — OK.
- `cmd /c npm test -- --reporter=dot` — 12 arquivos, 57 testes aprovados.
- `cmd /c npm run build` — OK. Avisos: comentários do `zod` no bundle e chunk principal > 500 kB (pré-existentes, não bloqueantes).
- Verificação em navegador (dev server, 01/12/2026): rota carregada, menu abre/fecha por clique e `Escape`, tab alterna, sem erros de console.
- `npm install framer-motion` reportou 8 vulnerabilidades no total; nenhuma correção automática foi aplicada.

## Limites

- Demo demonstrativa: não persiste dados e não representa funcionalidade operacional.
- Sem link na Sidebar; acesso direto pela rota.
- Sem commit, push ou deploy.
