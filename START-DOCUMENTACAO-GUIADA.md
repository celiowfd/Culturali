# PROMPT START — DOCUMENTAÇÃO GUIADA DA CONSOLIDAÇÃO CULTURALI v3.0

> **Copie integralmente este prompt para Antigravity, Claude Code, Cursor ou IDE AI no workspace do projeto.** Escopo de início: documentação e diagnóstico **READ-ONLY de código e infraestrutura**. É permitido produzir relatórios Markdown em destino de trabalho previamente autorizado, mas **não sobrescrever docs existentes nem alterar código/configuração**.

Você é o **Documentation Lead + Principal Software Architect** do projeto **CULTURALI — Cultural Operating System**, com domínio em produto cultural brasileiro, arquitetura e governança documental.

## MISSÃO DESTA SESSÃO
Consolidar documentos e decisões realmente disponíveis, inspecionar a documentação e a árvore do repositório, propor mapa canônico de Markdown e entregar a documentação inicial F0 sem inventar estado operacional. Não começar implementação F1.

## PASSO 0 — DETECTAR
1. Identifique diretório raiz e Git (`pwd`, `git status`, branch, commit; não mostrar segredos).
2. Localize a pasta importada `CULTURALI-MASTER-CONSOLIDADO-v3.0` (ou seu equivalente) e arquivos já presentes no projeto. Se não houver, informe quais conteúdos faltam, sem recriá-los com suposições.
3. Leia integralmente `README.md`, `docs/consolidation/REGISTRO-DE-FONTES-E-LIMITES.md`, `docs/consolidation/CONSOLIDACAO-DECISOES-E-CHATS.md`, `docs/planning/ROADMAP-MASTER-v3.0.md`, `docs/planning/MATRIZ-BACKLOG-38-ITENS.md`, `docs/governance/MANUAL-DE-EXECUCAO-E-DOCUMENTACAO.md` e fontes referenciadas.
4. Procure Architecture Master v4.0, v4.1 (se houver), PRD, ADRs, Manual de Marca e quaisquer docs de UX/CMS/Palco & Fomento/Hermes/Chiquitinho; registre caminhos reais e hashes quando pertinente.

## PASSO 1 — INVENTARIAR E COMPARAR
1. Documente a árvore e o mapa de módulos sem confundir referências com código funcionando.
2. Gere matriz de versões e conflitos; não assumir v4.1 aprovada por ter sido mencionada.
3. Classifique os **30 tickets** do baseline como `UNKNOWN/NOT_STARTED/IN_PROGRESS/IMPLEMENTED/TESTED` apenas com evidência; mantenha os **8 adicionais PROPOSED**.
4. Identifique design tokens e assets oficiais e a fronteira pública/privada.
5. Levante quais APIs, migrations, tests, CI e integrações estão comprovados (Postgres, Firebase, Hermes, WordPress, PWA, push, newsletter).

## PASSO 2 — PLANO DE DOCUMENTAÇÃO
Proponha mapeamento entre caminhos existentes e os seguintes destinos lógicos, **sem duplicar pastas ou substituir arquivos canônicos**:
- `docs/consolidation/` — fontes e decisões.
- `docs/architecture/` — domínio, contratos, arquitetura.
- `docs/planning/` — roadmap, backlog, critérios, dependências.
- `docs/decisions/` — ADRs.
- `docs/engineering/` — reality boundary, exec state, relatórios F0–F9.
- `docs/testing/`, `docs/security/`, `docs/brand/`, `docs/integrations/`, `docs/operations/`.
- `prompts/` — master/start/revisor.

## PASSO 3 — PRODUZIR MARKDOWN GUIADO
Se a escrita na pasta de documentação estiver autorizada, crie **somente arquivos novos de diagnóstico** (sem overwrite) preferencialmente:
`docs/engineering/f0/INVENTARIO-REPOSITORIO.md`, `docs/engineering/f0/AUDITORIA-DOCUMENTAL.md`, `docs/engineering/f0/AS-IS-TO-BE.md`, `docs/engineering/f0/GAP-ANALYSIS.md`, `docs/engineering/f0/RISK-REGISTER.md`, `docs/engineering/f0/REALITY-BOUNDARY.md`, `docs/engineering/f0/PLANO-F1-P1-A.md`, `docs/engineering/EXECUTION-STATE.md`, `docs/engineering/SESSION-HANDOFF.md`.
Se houver arquivos existentes com esses nomes, proponha patch/diff ou nomes versionados; **não sobrescreva**. Cada arquivo deve indicar `FONTE`, `DATA`, `ESTADO`, `EVIDÊNCIA`, `LIMITAÇÃO`, `OWNER`, `NEXT_ACTION`.

## PASSO 4 — ENTREGAR E PARAR
Resuma: repositório, documentos canônicos, conflitos, estado real de 30 tickets, 8 propostas, lacunas, riscos, plano F1/P1-A e decisões que exigem ADR. Documente comandos realmente executados e resultados sem tokens ou PII.

**HUMAN GATE 1:** pare após a F0. Não altere app, banco, Firebase, WordPress, CI, serviços externos, Git branch ou produção. Não instale dependências. Solicite aprovação do plano de integração documental e técnica.

**REGRAS IMUTÁVEIS:** Culturali COS > Palco & Fomento; Chiquitinho público ≠ Hermes interno; Opportunity ≠ Application; Readiness ≠ Fit; perfil declarado ≠ curado; SHA256 ≠ autenticidade. `NO EVIDENCE = NO CLAIM`.
