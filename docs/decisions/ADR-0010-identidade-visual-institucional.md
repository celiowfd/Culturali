# ADR-0010 — Identidade visual institucional do Website público

**Status:** Aceito com limitação (Human Gate 1 — 27/11/2026)  
**Data:** 27/11/2026  
**Contexto:** Integração do hotsite `culturali-hotsite-marca-v2.zip` ao Culturali

## Contexto

O prompt de integração exige a identidade oficial descrita no Manual de Marca v2.0. O PDF normativo **não foi localizado** no workspace. O hotsite traz apenas derivados raster: `simbolo-patrimonial-referencia.png`, `culturali-marca-clara.webp`, `culturali-marca-referencia.png` e fotografias culturais. O master vetorial oficial também está ausente. O app operacional usa um símbolo arquitetônico em SVG na Sidebar e tipografia própria (ADR-0004).

## Decisão

- Adotar, **somente no Website público**, o símbolo patrimonial de referência do hotsite como marca **provisória**, sempre rotulada como tal até a chegada do master SVG aprovado.
- Não redesenhar o símbolo, não substituí-lo pelo “C” circular usado no manifesto anterior e não aplicar neon na identidade institucional.
- Paleta institucional obrigatória no Website: Azul Noite `#0E1B2B`, Ouro Patrimonial `#C9A65B`, Marfim Cultural `#F7F3E9`, Cinza Editorial `#6B6B6B`, Oliva Mineral `#A7A08A`.
- Cores operacionais (cyan, purple, blue) permanecem restritas ao dashboard Palco & Fomento; não substituem o ouro institucional.
- Tipografia institucional: Montserrat Alternates (display), Montserrat (texto), Cinzel (editorial/títulos), JetBrains Mono (dados técnicos). O dashboard mantém seus tokens ADR-0004.
- Assets são copiados para `public/assets/brand/` com proveniência documentada. Os zips continuam fora do commit.
- Nenhuma imagem é declarada “oficial”; todas são referências aprovadas para protótipo.

## Consequências

- Positivas: Website alinhado aos mockups recebidos; fronteira clara entre identidade institucional e DS operacional.
- Negativas: símbolo raster pode pixelar em alta densidade; falta o master vetorial; fontes dependem de carregamento externo se a rede não estiver disponível.

## Evidência

- `culturali-hotsite-marca-v2.zip` (12 entradas inspecionadas em diretório temporário).
- SHA-256 de `index_home.html` igual ao `index.html` do zip: `FAD891CB...CD44`.
- `public/assets/brand/`, `tailwind.config.js`, `index.html`, `src/styles/index.css`.
- Ausência registrada de `Culturali_Manual_de_Marca_v2.0(1).pdf` e do master SVG.
