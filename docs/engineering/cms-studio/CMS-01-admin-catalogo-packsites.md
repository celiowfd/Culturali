# CMS-01 — Admin / CMS: catálogo de ferramentas PackSites

**Data:** 01/12/2026  
**Escopo:** área administrativa demonstrativa para catálogo e ativação/desativação de ferramentas.  
**Origem inventariada:** `D:\Google Drive\PackSites` (somente leitura; nenhum binário copiado para o repositório).

## Objetivo atendido

Criar a área **Admin / CMS** no Palco & Fomento, importar o inventário de plugins/temas/core/templates do acervo WordPress para um catálogo interno, e permitir **Ativar/Desativar** cada item dentro da aplicação.

## O que foi implementado

- **Rota:** `/app/admin/cms` (protegida pela guarda de UX `RequireDemoSession`, como o restante de `/app`).
- **Navegação:** item “Admin / CMS” na Sidebar.
- **Catálogo:** `src/modules/cms/catalog.ts` com metadados (nome, versão inferida, tipo, categoria, execução, caminho de origem, tamanho, data, capacidades, notas).
- **Estado local:** `src/modules/cms/cmsStore.ts` em `localStorage` (`culturali.cms.tools.v1`), com default ativo para os itens da pasta `PLugins para modulos`.
- **UI:** `src/modules/cms/CmsAdminPage.tsx` com busca, filtros (categoria/tipo/status), contadores, cards e botão Ativar/Desativar.
- **Testes:** `catalog.test.ts` e `cmsStore.test.ts`.

## Inventário (PackSites)

| Métrica | Valor |
|---|---:|
| Zips totais no acervo (recursivo) | 126 |
| Zips fora de `ATUALIZADO DIA 07-11-2024` | 77 |
| Itens catalogados na UI (deduplicados/curados) | 76 |

A pasta `ATUALIZADO DIA 07-11-2024` contém 49 zips legados; foi deixada fora do catálogo inicial para evitar ruído, mas permanece inventariável em ciclo futuro.

### Itens priorizados da pasta “PLugins para modulos”

| Ferramenta | Arquivo | Status default |
|---|---|---|
| Joinchat / WhatsApp Chat (Creame) | `PLugins para modulos\creame-whatsapp-me.6.4.5.zip` | Ativo |
| Elementor | `PLugins para modulos\elementor.4.4.2.zip` | Ativo |
| SupportCandy | `PLugins para modulos\supportcandy.3.5.7.zip` | Ativo |

## Boundary / segurança

- **Plugins WordPress/PHP não são executados** dentro do Culturali. “Ativar/Desativar” controla disponibilidade no catálogo interno da aplicação (demo).
- Nenhum zip foi copiado para o repositório; o catálogo registra apenas metadados e caminho de origem externo.
- Sem instalação WordPress, sem banco MySQL/WP, sem BFF, sem credenciais, sem deploy.
- Guarda `/app` é UX-only; autorização real continua `BLOCKED` (ADR-0007). Firebase `NOT_CONFIGURED` (ADR-0002).
- WordPress continua sendo opção editorial avaliada, não runtime integrado (ADR-0012/0013/0005).

## Evidência (01/12/2026)

- `cmd /c npm run typecheck` — OK.
- `cmd /c npm test -- --reporter=dot` — **15 arquivos / 66 testes** aprovados.
- `cmd /c npm run build` — OK.
- Browser (dev server): login demo → `/app/admin/cms` carregou; “Ativar Yoast SEO Premium 27.4” alterou para “Desativar...” e gravou `localStorage` `culturali.cms.tools.v1`; zero erros de console.

## Documentos relacionados

- `PROMPT-CRIACAO-FERRAMENTAS.md` — prompt de criação e matriz de referência para transformar capacidades observadas no acervo em funcionalidades **nativas** do Culturali (sem executar nem copiar WordPress).

## Próximos passos (gateados)

1. Revisar/curar os 49 zips legados de `ATUALIZADO DIA 07-11-2024` e decidir inclusão.
2. Definir mapeamento “ferramenta WP” → “capacidade nativa Culturali Studio/BFF”.
3. Se houver decisão de WordPress real: instalar em ambiente isolado, com banco próprio e ponte por BFF/API (ADR-0013), nunca executando plugin no frontend.
4. Antes de persistência real: auth/BFF/RBAC, storage, auditoria e revisão de licenças dos pacotes proprietários.
