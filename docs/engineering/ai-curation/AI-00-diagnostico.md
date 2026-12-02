# AI-00 / CUR-00 — Diagnóstico do Chiquitinho e da Central de Curadoria

**Data:** 27/11/2026  
**Repositório:** `E:\GITHUB\Culturali`, branch `main`, HEAD auditado `2f730b7`  
**Estado:** diagnóstico e proposta. **Nenhuma infraestrutura crítica, contrato, auth ou banco foi modificado.**

> Regra operacional: **NO EVIDENCE = NO CLAIM**. UI declarativa, contratos TypeScript e heurística não são IA operacional.

---

## 1. Escopo e método

Inspeção estática de `src/`, `contracts/`, `docs/`, `package.json`, `.env.example`, bundle `dist/` e relatório de auditoria. Nenhum modelo, endpoint, SDK de LLM, adaptador Hermes ou serviço de curadoria foi encontrado.

---

## 2. Chiquitinho existente

| Superfície | Evidência | Estado real |
|---|---|---|
| Painel contextual desktop | `src/components/layout/ContextPanel.tsx:15` | `hidden xl:flex`, `aria-label="Assistente Chiquitinho"` |
| Cabeçalho | `ContextPanel.tsx:18-21` | imagem remota + “Seu agente cultural inteligente” |
| Sugestões fixas | `ContextPanel.tsx:9,25-35` | 5 frases estáticas; “Olá, João!” em `:26` |
| CTA | `ContextPanel.tsx:37-44` | toast: “Chiquitinho está em modo demonstrativo — sem IA real.” |
| Dica do dia | `AppShell.tsx:9-12,17,29` | textos estáticos por rota |
| Onde aparece | `AppShell.tsx:29` | somente `/` e `/inscricoes` |
| Jornada | `src/modules/dashboard/JornadaPage.tsx:93-110` | card, sugestão fixa, botão sem handler e aviso explícito `:109` |
| Análise de aderência | `src/modules/applications/ApplicationsPage.tsx:126-160` | chama `analyzeFit`; aviso `:156` — heurística local, não IA |
| Mascote | `src/lib/media.ts:16-17` | URL fixa do protótipo |
| Chat / conversa | — | **NÃO EXISTE** input, histórico, streaming, estado “digitando” ou indicador de modelo |

**Conclusão:** chamada real a modelo/API: **NÃO EXISTE**. O que existe é UI, toast e função determinística local.

---

## 3. Contratos existentes

Três arquivos em `contracts/`:

- `agent-contracts.ts`: `AgentType` `:4-10`, `ProjectStatus` `:12-17`, `CurationDecision` `:19`, `CulturalAgentProfile` `:21-33`, `CulturalProjectEntity` `:35-44`, `SmartEvidenceUploadPayload` `:46-54`, `CulturalProfileReadinessScore` `:56-67` (pesos 15/10/15/20/20/5/5/5/5 = 100), `CurationDecisionRecord` `:69-76`.
- `authorization-contracts.ts`: `Role` `:4` (inclui `CURADOR`, `EDITOR`, `ADMIN`, `SUPER_ADMIN`), `AuthContext` `:6-12`, `AccessDecision` `:14-17`.
- `reality-boundary.ts`: `ComponentState` `:4-16`, `RealityBoundaryEntry` `:18-28`.

Todos são `type`/`interface`. **Nenhum** é importado por `src/`; `AccessDecision`, `CurationDecisionRecord`, `SmartEvidenceUploadPayload` e `RealityBoundaryEntry` nunca são instanciados. `src/contracts/index.ts:1-2` é placeholder.

---

## 4. Hermes Intelligence OS e serviços de IA

**NÃO EXISTE** código, pacote, adaptador, config, endpoint, variável de ambiente ou documento operacional do Hermes.

O nome aparece apenas como rótulo: `src/components/layout/Sidebar.tsx:99-105` (sem handler/rota), protótipos em `docs/design/`, `ADR-0004:24`, `initial-assessment.md:85,225,274,292`. `src/services/index.ts:1-2` e `src/app/router.tsx:1-2` são placeholders.

Em `src/` **não há** `fetch(`, `axios`, `XMLHttpRequest`, `WebSocket`, OpenAI, Anthropic, Gemini, Vertex, Firebase AI, `import.meta.env`, `MODEL_ID` ou `PROMPT_VERSION`. `.env.example:1-13` só tem `DATABASE_URL` e Firebase comentado. “Prompt Master v6.0” citado nos contratos é referência documental, não prompt de runtime.

---

## 5. Evidence Vault e curadoria

Contrato existe em `contracts/agent-contracts.ts:46-54` (`SmartEvidenceUploadPayload`: `assetId`, `consentGiven`, `rightsAssigned`, `thirdPartyData`, `publicAuthorization`, `metadata`). Implementação funcional: **NÃO EXISTE**.

O que existe é apenas um booleano de sessão:

- `WorkspaceProvider.tsx:43-49` — `Achievement.evidence: boolean`; seeds `:171-175`.
- `AgendaPage.tsx:160-171` — `completeEvent(importEvidence)` cria `Achievement` com `evidence: true` e avisa `:170` que não houve publicação automática.
- `PortfolioPage.tsx:246-249` — checkbox “Possuo evidências desta realização”; exibição em `:103`.
- `PortfolioPage.tsx:schemas.ts:38-43` — `evidence: z.boolean()`.

**Não existem** upload, `FormData`, bucket, hash, metadados persistidos, consentimento real, cessão de direitos, clipes, documentos, preview, versionamento nem auditoria. A navegação “Acervo & Evidências” (`Sidebar.tsx:25,84-95`) é botão sem handler.

Curadoria executável: **NÃO EXISTE**. Não há máquina de estados, fila, `curatorId`, rationale, histórico, decisão ou trilha de auditoria. O funil em `WorkspaceProvider.tsx:31-32,262-268` é de **inscrições**, não de curadoria (`ApplicationsPage.tsx:184-187` deixa isso explícito). Filtros em `RadarPage.tsx:115-125` filtram oportunidades demonstrativas.

---

## 6. Heurística de aderência — o que é e o que não é

`src/modules/applications/utils.ts:1-62` é função pura e determinística; `:29-32` afirma: “Não é IA, não consulta edital oficial e não garante elegibilidade.”

- `:8-19` — 10 termos temáticos fixos; `:21` — 10 termos de perfil; `:23` — `orçament`.
- `:25-27` — `text.includes(term)` (substring, sem limites de palavra e sem normalização de acento).
- `:34-38` — lowercase `pt-BR` e contagens literais.
- `:40-43` — `min(96, 45 + min(themeHits,5)*7 + min(profileHits,5)*5 + min(sharedTerms,4)*8 - (call.includes('orçament') ? 4 : 0))`.
- `:45-48` — pendências fixas; `:50-54` — três notas interpoladas; `:56-61` — rótulos por limiar (≥80, ≥60, senão baixa), todos com “estimativa”.

Mesma entrada produz sempre a mesma saída. **Não há** modelo, prompt, embedding, sinônimo semântico, inferência, aleatoriedade, aprendizado, persistência ou chamada de rede. Testes: `src/modules/applications/utils.test.ts:1-23` (determinismo, faixa 80–96, pendências, rótulo) e `:18-22` (comparações).

---

## 7. Segurança de IA

Existe apenas proteção genérica: CSP no dev server (`vite.config.ts:15-33`), política de produção documentada (`README.md:34-45`), Zod (`applications/schemas.ts:3-6`, `portfolio/schemas.ts:30-43`), whitelist de YouTube (`portfolio/schemas.ts:4-28`) e `inert`/`aria-hidden` do `BottomSheet.tsx:23-34`.

**NÃO existem em código:** regra de prompt injection, sanitização de prompt/output, tool registry com allowlist, política de ferramentas de escrita, isolamento por `organizationId`/`territoryId`, auditoria de decisões de IA, `dompurify`/`sanitize-html`/`rehype-sanitize`.

A auditoria de segurança existente cobre a SPA e a configuração, **não ameaças de IA**: as palavras `Hermes`, `Chiquitinho`, `curadoria`, `injeção`, `prompt`, `LLM`, `OpenAI`, `Gemini`, `Vertex` e `Evidence Vault` não aparecem no texto extraído do PDF. `curador` só aparece na lista de papéis.

---

## 8. Design System aplicável

Tokens: `tailwind.config.js:7-15` (famílias), `:17-32` (tipografia), `:33-46` (raios), `:47-55` (espaçamento), `:56-78` (cores, incluindo cyan `#00FFFF`, violet `#8B5CF6`, electric `#3B82F6`), `:79-90` (motion). Glass: `src/styles/index.css:56-82`; foco `:118-122`; reduced motion `:142-149`; Lucide 1.75 `:151-153`.

Referência: `docs/design/stitch/stitch_palco_fomento_platform/culturali_palco_fomento_design_system.md:10` (Chiquitinho), `:19` (cyan), `:149-151` (painel direito de 300px + bottom sheets), `:206-213` (voz pt-BR e transparência). `ADR-0004:13-20` e conflito de tokens `:22-24`.

Componentes reutilizáveis: `ContextPanel.tsx:11-58`, `BottomSheet.tsx:11-64`, `Toast.tsx:9-24`, `GlassCard.tsx:8-10`, `StatusBadge.tsx:3-26`, `MetricCard.tsx:23-45`. Estados visuais existentes: aguardando análise, checklist pronto/pendente, badges de etapa e toast de modo demonstrativo. **Não há** chat, carregamento, erro de modelo, retry ou mensagens persistentes.

---

## 9. Testes e documentação

Apenas 10 casos em 2 arquivos (`utils.test.ts`, `schemas.test.ts`). **Não existem** testes de contratos, Hermes, curadoria, IA, API, prompt injection, isolamento, `ContextPanel`, `BottomSheet` ou `WorkspaceProvider`.

Documentação relevante: `initial-assessment.md:74-89` (arquitetura-alvo), `:104-105` (domínios previstos, nenhum implementado), `:163-170` (Firebase não configurado), `:225` (cores), `:274,277-292` (contratos e fases futuras), `:313-330` (Reality Boundary); `ADR-0002:3,9-30`, `ADR-0003:9,13-18`, `ADR-0004`, `ADR-0001`, `README.md:13-18,34-47`. `ADR-0002:30` cita `contracts/auth-contracts.ts`, arquivo que **não existe**.

---

## 10. Preservar vs. greenfield

### Preservar

Stack, tokens e componentes UI; `ContextPanel` e `BottomSheet` como base visual; contratos de agente/autorização/reality boundary como ponto de partida; heurística determinística **rotulada como heurística**; 10 testes existentes; `ADR-0002` (decisão de Firebase com implementação adiada); regra `NO EVIDENCE = NO CLAIM`.

### Não existe — exige decisão/ADR

1. Registro do Chiquitinho (`identity`, `capabilities`, `allowed_tools`, `permissions`, `contexts`, `memory_policy`, `privacy_policy`, `risk_level`, `human_gate`, `audit`, `output_schema`).
2. Conversa, histórico autorizado, fontes e confirmações.
3. Hermes: adaptador, registry, model router, policy guard, workflow, evaluation, observability.
4. Serviço de IA, chaves de modelo, prompt versionado, validação de output.
5. Tool registry e jail/policy guard executáveis.
6. Evidence Vault funcional (upload, metadados, consentimento, direitos, hash, auditoria).
7. Máquina de estados e decisões de curadoria com segregação de funções.
8. Persistência das entidades `AI_*`, `CURATION_*` e `AUDIT_EVENT`.
9. Isolamento por usuário/organização/território.
10. Testes de IA, prompt injection e avaliação com casos culturais brasileiros.

---

## 11. Arquitetura proposta (para aprovação, não implementada)

```text
src/modules/ai/          interface conversacional, estados, sugestões, fontes
src/modules/curation/    fila, detalhe, decisão humana, auditoria
contracts/ai-contracts.ts        AgentRegistry, AIRun, AIResponse, ToolExecution
contracts/curation-contracts.ts  Case, Review, Decision, EvidenceLink
src/services/hermes/     adaptador com estado NOT_CONNECTED/BLOCKED até integração verificada
BFF                      authz, policy guard, tool allowlist, auditoria
PostgreSQL               tabelas AI_*/CURATION_*+ AUDIT_EVENT, migrations aprovadas
```

Regra central: **não reconstruir Hermes dentro do módulo**. Sem integração verificada, o adaptador deve expor `NOT_CONNECTED` e a UI deve dizer explicitamente que a análise é preliminar automatizada ou heurística local — nunca “IA real”.

Contrato de resposta sugerido (exemplo de formato, **não** resultado real):

```json
{
  "analysis_type": "opportunity_fit",
  "status": "needs_human_review",
  "summary": "Análise preliminar da oportunidade.",
  "criteria": [],
  "evidence_references": [],
  "missing_information": [],
  "recommendations": [],
  "fit_score": null,
  "confidence": "insufficient_data",
  "warnings": ["Elegibilidade ainda não confirmada."],
  "requires_human_review": true
}
```

Validar qualquer saída com schema e regras determinísticas antes de exibir ou usar em workflow.

---

## 12. Tool registry e política propostos

Leitura/análise: `profile.read`, `project.read`, `project.suggest`, `opportunity.read`, `opportunity.analyze`, `evidence.read_metadata`, `evidence.suggest_classification`, `portfolio.suggest`, `curation.read`, `curation.request_review`.

Escrita (desabilitada até G-IA-3): `project.update`, `portfolio.update`, `curation.submit`, `notification.create`, `publication.request`.

Toda ferramenta exige: identidade, organização/contexto, ação, política, risco, argumentos, execução em permissão, validação do resultado e auditoria. Documentos externos (editais, PDFs, páginas, buscas) são dados não confiáveis e **nunca** instruções administrativas.

---

## 13. Matriz de permissões proposta

| Ação | SUPER_ADMIN | ADMIN | CURADOR | EDITOR | AGENTE | VISITANTE |
|---|---|---|---|---|---|---|
| `ai.conversation.read/write` | ✓ | ✓ (próprio) | ✓ (próprio) | ✓ (próprio) | ✓ (próprio) | — |
| `ai.context.read` | ✓ | ✓ (escopo) | ✓ (escopo) | ✓ (escopo) | ✓ (próprio) | — |
| `curation.case.read` | ✓ | ✓ | ✓ (fila) | ✓ (somente leitura) | submissão própria | — |
| `curation.case.assign` | ✓ | ✓ | ✓ | — | — | — |
| `curation.case.decide` | ✓ | ✓ (fora do próprio escopo) | ✓ (escopo) | — | — | — |
| `curation.publish.authorize` | ✓ | ✓ | ✓ (quando policy permitir) | — | — | — |
| `ai.tool.execute` (escrita) | ✓ | ✓ | — | — | — | — |

Backend valida cada ação; segregação de funções impede que o autor aprove sua própria submissão quando aplicável.

---

## 14. Plano de fases

| Fase | Entrega | Gate |
|---|---|---|
| AI-00 | Este diagnóstico | aprovação do plano |
| AI-01 | Contrato do agente com capacidades desabilitadas por padrão | aprovação do contrato |
| AI-02 | Interface responsiva (dock, bottom sheet, estados, fontes) | aprovação de UX e a11y |
| AI-03 | Adaptador Hermes `NOT_CONNECTED` com testes | credenciais/endpoint aprovados |
| AI-04 | Leitura e sugestão de perfil/projeto sem escrita | authz e isolamento aprovados |
| AI-05 | Análise de editais com fit score versionado | validação com casos conhecidos |
| CUR-01 | Domínio de curadoria, estados e transições no BFF | ADR de curadoria e auditoria |
| CUR-02 | Interface da central com decisão humana | revisão de segurança |
| CUR-03 | Evidence Vault integrado com direitos e metadados | ADR de storage |
| CUR-04 | Publicação autorizada, versionada e auditável | G-CMS-2/G-IA-3 |
| AI-06 | Testes, avaliação, prompt injection, E2E, a11y | parecer de revisão |
| AI-07 | Revisão independente | aprovação final |
| AI-08 | Documentação e Reality Boundary | aceite; sem claim de produção sem evidência |

---

## 15. Riscos

- **Alto:** confundir heurística com IA real ou modelo não conectado com integração operacional.
- **Alto:** prompt injection via edital/PDF; ausência de policy guard e sanitização.
- **Alto:** autorização ausente (F-03) permite decisões e publicações fora de escopo.
- **Alto:** isolamento por usuário/organização existe só como tipo; risco de acesso cruzado quando houver persistência.
- **Médio:** Evidence Vault hoje é só `boolean`; não há consentimento, direitos ou proveniência auditável.
- **Médio:** ausência de avaliação com casos culturais brasileiros pode produzir recomendações infundadas.
- **Baixo:** `ADR-0002:30` referencia arquivo inexistente (`auth-contracts.ts`).

---

## 16. Estratégia de testes

- Contratos: validação de `AIResponse`, pesos do fit score, transições de curadoria, `AccessDecision`.
- Unitários: heurística existente como baseline, normalização, schema de output, registry de ferramentas.
- Integração: leitura autorizada, isolamento, tool execution, persistência, auditoria, publicação.
- Segurança: prompt injection, exfiltração, acesso cruzado, IDOR, validação de argumentos, recusa com evidência insuficiente.
- Avaliação: casos culturais brasileiros autorizados ou sintéticos, com respostas corretas, recusas e incerteza.
- E2E/a11y: conversa, fontes, confirmação, teclado, foco, leitor de tela, contraste.

---

## 17. Gates humanos obrigatórios

| Gate | Decisão necessária antes de agir |
|---|---|
| G-IA-1 | Aprovar este diagnóstico e o contrato do agente com capacidades mínimas. |
| G-IA-2 | Aprovar modelo/endpoint/credenciais do Hermes; até lá, adaptador permanece `NOT_CONNECTED`. |
| G-IA-3 | Aprovar auth/BFF, RBAC/ABAC, isolamento e auditoria antes de qualquer ferramenta de escrita. |
| G-IA-4 | Aprovar política de memória/retensão e privacidade de conversas. |
| G-IA-5 | Aprovar persistência das entidades `AI_*`/`CURATION_*` e migrations. |
| G-IA-6 | Aprovar processos de curadoria, segregação de funções e publicação. |
| G-IA-7 | Aprovar commit da frente de segurança em andamento; **sem push**. |

---

## 18. Síntese operacional

O repositório tem **UI fake do Chiquitinho**, **heurística determinística local** e **contratos TypeScript declarados**. Hermes Intelligence OS, serviços de IA, Evidence Vault funcional e curadoria executável **não existem**. Nenhum destes deve ser descrito como integrado, operacional ou em produção sem evidência específica.

---

## Adendo 01/12/2026 � Atendimento Chiquitinho (demo local)

**Estado:** IMPLEMENTADO LOCALMENTE / TESTADO (unit�rio) / BROWSER_VERIFIED parcial n�o registrado.

| Item | Estado | Evid�ncia |
|---|---|---|
| Upload JPG/PNG/PDF, m�x. 10MB | Implementado | src/modules/ai/uploads.ts, uploads.test.ts, UI em ChiquitinhoAssistant.tsx |
| Reposit�rio tempor�rio local, reten��o 10 dias | Implementado (demo) | src/modules/ai/temporary-repository.ts (IndexedDB), limpeza purgeExpiredDocuments na abertura |
| Exibi��o de anexos no chat | Implementado | ChiquitinhoAssistant.tsx |
| Exporta��o PDF com carimbo "Produzido por culturali.org" | Implementado (demo visual) | src/modules/ai/analysis-pdf.ts, nalysis-pdf.test.ts |
| Assinatura ICP-Brasil / criptogr�fica real | **BLOCKED** | Sem certificado/chaves/BFF/pol�tica aprovada |
| Upload/armazenamento server-side com reten��o garantida | **BLOCKED** | Sem BFF/storage/auth/RLS |
| Leitura/OCR/IA real de documentos | **NOT_CONNECTED** | Sem modelo/servi�o autorizado |

A exporta��o PDF inclui aviso expl�cito: assinatura demonstrativa, sem validade jur�dica. O reposit�rio tempor�rio � local ao navegador; n�o � garantia de armazenamento em servidor.
