# Auditoria de segurança — CULTURALI Palco & Fomento

Relatório em pt-BR gerado em `26/11/2026` a partir do estado do repositório em `main`, HEAD `2f730b7`, e reemitido em `27/11/2026` com a credencial de desenvolvimento redacionada e as mitigações aplicadas no working tree registradas.

> O HEAD auditado permanece `2f730b7`. As mitigações abaixo ainda não foram commitadas; portanto o relatório descreve o estado auditado e, em seção separada, o estado atual do working tree.

## Arquivos

- `relatorio-auditoria-seguranca.pdf` — relatório final (A4, 8 páginas).
- `gerar_relatorio.py` — gerador do PDF, gráficos e rasterização de verificação.
- `verificar_relatorio.py` — checagem automática de páginas, texto, imagens e limites.
- `graficos/rosca-severidade.png` — gráfico de rosca por severidade.
- `graficos/barras-categoria.png` — gráfico de barras por categoria.
- `verificacao/pagina-01.png` … `verificacao/pagina-08.png` — rasterização das páginas para conferência visual.

## Regenerar

O ambiente Python é isolado em `.venv/` (reportlab, matplotlib, pypdf e pypdfium2). Não foi instalado nada globalmente.

```powershell
# a partir da raiz do repositório
& 'docs\security-audit\.venv\Scripts\python.exe' 'docs\security-audit\gerar_relatorio.py'
& 'docs\security-audit\.venv\Scripts\python.exe' 'docs\security-audit\verificar_relatorio.py'
```

Para recriar o ambiente:

```powershell
python -m venv 'docs\security-audit\.venv'
& 'docs\security-audit\.venv\Scripts\python.exe' -m pip install reportlab matplotlib pypdf pypdfium2
```

## Resultado da verificação

`APROVADO`: 8 páginas, gráficos presentes nas páginas 2 e 3, nenhum texto fora dos limites, nenhum marcador corrompido e as três issues delimitadas até `--- FIM ISSUE 3 ---`.

## Reemissão de 27/11/2026 — mitigações no working tree

Aplicadas antes de qualquer commit e ainda pendentes de aprovação:

- **F-01 (parcial):** `.env.example`, `ADR-0003` e `initial-assessment.md` passaram a usar apenas placeholders; a senha literal foi redacionada também neste gerador e no PDF reemitido. A rotação da senha do container e o secret scanning no CI continuam pendentes e exigem decisão humana.
- **F-02:** `.env.example` agora documenta que variáveis `VITE_*` são públicas, mantém Firebase comentado e separa service account para o BFF. `ADR-0002` registra a regra de rejeição de defaults inseguros.
- **F-04:** dev server envia CSP e headers de segurança; `README.md` documenta a política de produção sem `unsafe-inline`/`unsafe-eval`.
- **F-05:** CDNs dos protótipos fixados em versões com SRI e `noindex`; handlers inline do protótipo iOS substituídos por listeners.
- **F-03 (parcial, 28/11/2026):** BFF e política RBAC/ABAC executável existem em `server/`, com ADR-0007 e ADR-0014 e 17 testes; a trilha de auditoria grava decisões. **Permanece aberto** porque não há Firebase configurado, sessão real, guardas na SPA, RLS/tenant ou atribuição administrativa de papéis. Não declare F-03 encerrado.

Nenhum push, commit, release ou alteração de código funcional da aplicação foi feito como parte desta auditoria.
