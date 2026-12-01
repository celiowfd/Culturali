# ADR-0012 — Avaliação de WordPress como CMS público

**Status:** Aceito para avaliação; instalação bloqueada (Human Gate 1 — 27/11/2026)  
**Data:** 27/11/2026  
**Contexto:** Usuário solicitou avaliar WordPress como CMS público

## Contexto

O prompt cita `culturali-tema-wordpress-v1.zip`; o arquivo **não foi localizado** em `E:\GITHUB\Culturali`, `E:\GITHUB`, Downloads ou Desktop. O README do hotsite menciona `culturali-wordpress-theme.zip`, também ausente. Hoje existe o Culturali Studio nativo (ADR-0005) com contratos e schemas, sem editor operacional.

## Decisão

- WordPress **não será instalado** neste ciclo. Nenhum tema será ativado, nenhum banco WordPress será criado.
- O tema recebido, quando existir, será inspecionado em diretório temporário: `style.css`, `functions.php`, templates, enqueue, escaping, traduções, Gutenberg, Elementor e compatibilidade.
- WordPress é avaliado como **opção editorial para o Website público**, não como substituto do Culturali Studio de domínio nem como camada de autenticação.
- Se adotado, WordPress terá banco próprio de conteúdo e se comunicará com o Culturali somente via BFF/API autorizada (ADR-0013). Nunca acessará PostgreSQL do domínio diretamente.
- Edição visual completa não será declarada apenas pela presença de um tema: exigirão blocos/padrões editáveis e testes reais.
- O Culturali Studio permanece como decisão vigente até ADR específico de substituição ou complemento.

## Consequências

- Positivas: evita duplicação de autenticação e entidades; preserva a stack React; risco operacional reduzido.
- Negativas: edição pública continua limitada ao código enquanto o tema não é avaliado; a equipe precisa manter duas opções em análise até a decisão final.

## Evidência

- Varredura de arquivos em `E:\GITHUB`,Downloads e Desktop (27/11/2026).
- README interno do hotsite (`WordPress`).
- `docs/engineering/wordpress/WP-00-avaliacao.md`.
