# AUDITORIA DOCUMENTAL — CULTURALI

**FONTE:** `docs/`, raiz do repositório e pacote v3.0 presente em arquivos soltos.  
**DATA:** 30/11/2026  
**ESTADO:** `CONCLUÍDO` com lacunas registradas.  
**EVIDÊNCIA:** `glob docs/**/*.md`, leitura de `README.md`, `EXECUTION-STATE.md`, `SESSION-HANDOFF.md`, ADRs e diagnósticos.  
**LIMITAÇÃO:** sem hashes de todos os arquivos; sem acesso a chats externos ou repositório remoto.  
**OWNER:** Documentation Lead.  
**NEXT_ACTION:** aprovar o mapa canônico e o patch proposto para os dois arquivos de estado.

---

## 1. Inventário documental por área

| Área | Arquivos encontrados | Situação |
|---|---|---|
| Decisões | `ADR-0001`..`ADR-0014` | Coerentes; ADR-0014 é o mais recente |
| Engenharia | `initial-assessment`, `project-status-report`, `website-integration-report`, `backlog-v1-f0-diagnostico`, `EXECUTION-STATE`, `SESSION-HANDOFF`, `f1/F1-01` | Existem, mas dois estão desatualizados quanto ao Docker |
| Diagnósticos específicos | `public-portal/PUBLIC-00`, `wordpress/WP-00`, `ai-curation/AI-00`, `cms-studio/CMS-00` | Válidos como diagnóstico, não como prova de runtime |
| Segurança | `security-audit/README.md`, PDF e verificações | F-03 atualizado para parcial em 28/11 |
| Design | `prototype-dashboard-ios.html`, `palco-jornada-cultural.html`, `docs/design/stitch/` | Protótipos; sem teste em navegador real registrado |
| Marca | `public/assets/brand/` (7 arquivos) | Manual v2.0 ausente |
| Pacote v3.0 | `README.md`, `ROADMAP-MASTER-v3.0.md`, `MASTER-EXECUCAO-AUTOMATIZADA-v3.0.md`, `START-DOCUMENTACAO-GUIADA.md`, `REVISOR-INDEPENDENTE-v3.0.md` | Na raiz, não em `prompts/` ou `docs/planning/` |

---

## 2. Matriz de versões e conflitos

| Documento | Versão / data | Conflito | Tratamento |
|---|---|---|---|
| `README.md` | v3.0, 27/11/2026 | É o README do **pacote**, não o README operacional do repositório; foi acrescentado um bloco de estado real em 28/11 | Preservar; propor README operacional separado no futuro |
| `ROADMAP-MASTER-v3.0.md` | v3.0 | Convivem roadmap v2.0 (no histórico) e v3.0 na raiz | v3.0 é referência atual declarada |
| `MASTER-EXECUCAO-AUTOMATIZADA-v3.0.md` | v3.0 | Instruções de fase e gates; não substitui ADRs | Preservar |
| `START-DOCUMENTACAO-GUIADA.md` | v3.0 | Escopo read-only; conflita com F1 já iniciado em 28/11 | Registrar F1 como `BLOCKED` e não avançar |
| Architecture Master v4.0 / v4.1 | ausentes | Não é possível comparar o backlog com a arquitetura canônica | Declarar `BLOCKED` documental |
| PRD / cloud.md | ausentes | Sem fonte de requisitos e operação | Declarar `BLOCKED` documental |
| Manual de Marca v2.0 | ausente | Identidade institucional permanece provisória (ADR-0010) | Não declarar marca oficial |
| Tema WordPress v1 | ausente | CMS WordPress bloqueado (ADR-0012) | Não instalar WordPress |
| `docs/consolidation/`, `docs/planning/`, `docs/architecture/`, `docs/governance/`, `docs/templates/`, `prompts/` | ausentes | Estrutura canônica do pacote não foi materializada | Propor mapa abaixo; não criar por suposição |

---

## 3. Mapa canônico proposto (sem duplicar pastas)

| Destino lógico | Conteúdo existente que deve migrar/referenciar | Ação |
|---|---|---|
| `docs/consolidation/` | `README.md` v3.0, `ROADMAP`, `MASTER`, `START`, `REVISOR` | Mover/copiar na aprovação; manter raiz como ponte |
| `docs/planning/` | `ROADMAP-MASTER-v3.0`, `backlog-v1-f0-diagnostico`, `MATRIZ-BACKLOG-38-ITENS` (ausente) | Criar somente com aprovação |
| `docs/decisions/` | ADR-0001..0014 | Já no lugar |
| `docs/engineering/f0/` | este pacote | Já no lugar |
| `docs/engineering/f1/` | `F1-01-fundacao-p1-a.md` + entregáveis F1 | Já iniciado |
| `docs/testing/` | relatórios de teste | Ausente |
| `docs/security/` | auditoria atual em `docs/security-audit/` | Propor consolidação futura, sem mover agora |
| `docs/brand/` | assets e design | Ausente |
| `docs/integrations/` | WordPress, Firebase, Hermes, editais | Ausente |
| `docs/operations/` | runbooks F9 | Ausente |
| `prompts/` | quatro prompts v3.0 | Mover na aprovação |

**Regra:** não mover nem renomear arquivos existentes sem aprovação; referências quebradas são piores que duplicação temporária.

---

## 4. Patch proposto para `docs/engineering/EXECUTION-STATE.md`

O arquivo atual afirma “PostgreSQL local ativo” e “BFF local encerrado; porta 3001 livre”. Em 30/11/2026 o Docker está offline. Patch proposto, **não aplicado** por causa da regra de não sobrescrever:

```diff
-## Verificações correntes
+## Verificações correntes (atualizado em 30/11/2026)
 
-- PostgreSQL local ativo; `.env` presente e fora do Git.
+- PostgreSQL local **BLOCKED**: daemon Docker offline; porta 5432 fechada.
+- `.env` presente e fora do Git.
+- Última execução real do banco/BFF: 28/11/2026; não há evidência de persistência pós-restart em 30/11.
```

## 5. Patch proposto para `docs/engineering/SESSION-HANDOFF.md`

```diff
-## Estado imediato
+## Estado imediato (30/11/2026)
 
-- Container `culturali-postgres` ativo, PostgreSQL 16.16, 3 migrations aplicadas.
+- Container `culturali-postgres` **não verificável**: daemon Docker offline nesta data.
+- Última evidência de 3 migrations aplicadas: 28/11/2026.
```

---

## 6. Conflitos e riscos documentais

| ID | Conflito | Risco | Ação |
|---|---|---|---|
| D-01 | README raiz é do pacote, não do produto | Leitor pode confundir plano com estado | Bloco de estado real já acrescentado |
| D-02 | Arquitetura v4.0/v4.1 ausente | Backlog sem fonte canônica | `BLOCKED` até fornecimento |
| D-03 | EXECUTION-STATE e SESSION-HANDOFF desatualizados | Declaração falsa de DB ativo | Patch proposto; aplicar após aprovação |
| D-04 | Documentos v3.0 na raiz, não em `prompts/`/`docs/planning/` | Estrutura canônica inexistente | Mapa proposto |
| D-05 | Sem hashes de docs e assets | Difícil provar qual versão foi aprovada | Adotar SHA-256 no próximo baseline |
| D-06 | Relatórios anteriores usam nomenclatura diferente (`backlog-v1-f0`) | Duplicidade conceitual | Referenciar como histórico, não substituir |

---

## 7. O que não pode ser afirmado

- Que a arquitetura v4.1 foi comparada — o documento não está no repositório.
- Que o Manual de Marca v2.0 foi seguido — o PDF não está disponível.
- Que o WordPress foi avaliado em runtime — não foi instalado.
- Que a documentação do pacote v3.0 está integralmente no repositório — só os arquivos listados na seção 1.
