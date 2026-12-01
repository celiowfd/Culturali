# Prompt de criação — ferramentas CMS inspiradas no acervo WordPress

**Status:** `REFERENCE_ONLY` · `SPECIFIED`  
**Data:** 01/12/2026  
**Fonte analisada:** `D:\Google Drive\PackSites` e catálogo `src/modules/cms/catalog.ts`  
**Finalidade:** servir de referência para criação de funcionalidades **nativas** no Culturali.  
**Não é:** instalação, execução ou porte de plugin WordPress.

> Regra operacional: **NO EVIDENCE = NO CLAIM**. Nenhum plugin listado aqui está instalado, executando ou integrado ao Culturali.

---

## 1. Regra de uso deste prompt

1. Os plugins WordPress do acervo são **referência funcional**, não dependência de runtime.
2. É proibido copiar código PHP, JS, CSS, templates, imagens ou assets proprietários dos plugins/temas.
3. É proibido instalar WordPress, MySQL/WP, PHP ou executar plugin dentro do frontend React.
4. A implementação nativa deve usar a stack vigente: **React + TypeScript + Vite + Tailwind + Lucide + React Router + React Hook Form + Zod**, com BFF/PostgreSQL apenas quando autorizado.
5. Cada criação deve ser incremental, testável e registrada com evidência. Não declarar `PRODUCTION_VERIFIED`.
6. Nenhuma ferramenta pode conceder autorização por si só; decisões privilegiadas continuam no BFF (ADR-0007).
7. Conteúdo rico, HTML e SVG exigem sanitização antes de renderizar/publicar (ADR-0005).
8. O prompt não autoriza commit, push, deploy, instalação de WordPress, Firebase ou uso de dados reais.

---

## 2. Prompt mestre (copiar e preencher)

```text
Atue como engenheiro sênior do Culturali (Palco & Fomento).

CONTEXTO
- Projeto React + TypeScript + Vite + Tailwind, com CMS nativo em src/modules/cms.
- O acervo WordPress em D:\Google Drive\PackSites é apenas REFERÊNCIA de capacidades.
- Não instalar WordPress, não executar PHP/MySQL, não copiar código ou assets proprietários.
- Autorização real é responsabilidade do BFF (ADR-0007); a UI não é barreira de segurança.
- Conteúdo rico deve ser sanitizado; nenhum eval/HTML arbitrário.

FERRAMENTA DE REFERÊNCIA: {{NOME_DA_FERRAMENTA}}
CAPACIDADES OBSERVADAS: {{LISTA_DE_CAPACIDADES}}
PROBLEMA CULTURALI: {{PROBLEMA_QUE_RESOLVE}}
PÚBLICO: {{ADMIN | EDITOR | CURADOR | GESTOR | AGENTE}}
MÓDULO ALVO: {{src/modules/...}}
FASE: {{CMS-02 | CMS-03 | ...}}

TAREFA
Projete e implemente a versão nativa mínima dessa capacidade no Culturali.

ENTREGÁVEIS OBRIGATÓRIOS
1. Diagnóstico curto: o que existe hoje, o que falta e o que NÃO será feito.
2. Contratos/tipos e schemas Zod, versionados quando houver conteúdo.
3. UI integrada ao Design System (Navy/dourado/glass), responsiva e acessível.
4. Estado local ou provider apenas se o escopo permitir; sem persistência real sem BFF/DB.
5. Testes unitários e de componente para regras e fluxo principal.
6. Documentação de boundary, riscos, limitações e evidência.
7. Comandos de verificação: typecheck, testes e build.

RESTRIÇÕES
- Sem dependências novas sem justificativa.
- Sem copiar nomes, textos, CSS ou código do plugin original.
- Sem upload/storage real, e-mail real, pagamento real ou integração externa sem gate.
- Sem declarar autenticação/autorização real se Firebase/BFF não estiverem configurados.
- Toda ação destrutiva ou publicação exige confirmação e auditoria.
- Se algo estiver bloqueado, escreva BLOCKED com o motivo.

CRITÉRIOS DE ACEITE
- Fluxo principal funciona em desktop e mobile.
- Teclado, foco visível, labels e contraste preservados.
- Estados vazio, carregando, erro e sucesso previstos.
- Nenhum erro de console.
- Typecheck, testes e build aprovados.
- Evidência registrada em docs/engineering/cms-studio/.

SAÍDA ESPERADA
Plano curto → arquivos alterados → código → testes → evidência → riscos → próximo gate.
```

---

## 3. Matriz de análise do acervo

| Referência WordPress | Capacidade observada | Equivalente nativo candidato | Fase sugerida | Risco principal |
|---|---|---|---|---|
| Elementor / Elementor Pro | Editor visual, widgets, templates, theme builder | Canvas de blocos do Culturali Studio, inspector de props e preview | CMS-03 | Complexidade alta; exigir sanitização e contratos versionados |
| Happy Addons / Essential Addons / JetElements | Biblioteca de widgets e efeitos | Biblioteca de blocos culturais registrados | CMS-03/04 | Explosão de escopo; começar por 6–8 blocos |
| SupportCandy | Tickets, status, prioridade, e-mail | Central de atendimento/ocorrências do agente ou curadoria | Pós-CMS | Privacidade, autorização por escopo |
| Joinchat / Creame WhatsApp | CTA flutuante, roteamento de conversa | Botão de contato contextual com mensagem pré-preenchida | Delta rápido | Não abrir conversa sem consentimento |
| Yoast SEO / Video SEO | Meta tags, schema, canonical, sitemap | Painel SEO por página + validação de metadados | CMS-06 | SSR/prerender ainda não decidido |
| Fluent Forms Pro | Formulários, campos, integrações | Form builder nativo com schema Zod e destino BFF | CMS-05 | Upload/anti-spam/LGPD |
| JetSearch | Busca AJAX e filtros | Busca facetada do Guia Cultural | Pós-F3 | Performance e índices |
| Bookly Pro | Agendamento e reservas | Agenda de serviços/oficinas com disponibilidade | Pós-F4 | Fuso, conflitos, cancelamento |
| CartFlows / OpenPOS | Funis, checkout, POS | Ingressos/contribuições e balcão cultural | Pós-F4 | Pagamento real exige gate e PCI |
| Gratora Donation | Doações e campanhas | Campanha de financiamento cultural | Pós-F4 | Compliance e transparência |
| WP Mail SMTP Pro | Entrega de e-mail | Serviço de notificações no BFF | Pós-BFF | Credenciais e reputação |
| Dashify Pro | Melhoria de admin | Dashboard administrativo do Studio | CMS-02 | Não replicar UI de terceiros |
| PixelYourSite | Pixels e eventos | Analytics interno com consentimento | Pós-CMS | LGPD e rastreamento |
| Betheme / Bridge / Phlox / Listeo / Motors | Temas e templates | Templates nativos do Culturali Studio | CMS-04 | Licenças e identidade visual |
| WordPress Core | Posts, páginas, mídia, usuários | CMS nativo, mídia e revisões | CMS-01..07 | Não reconstruir WordPress inteiro |

---

## 4. Prompts específicos por prioridade

### 4.1 Elementor → Canvas de blocos Culturali

```text
Implemente no Culturali Studio um canvas mínimo de blocos inspirado em editores visuais,
sem copiar Elementor.

Escopo:
- lista de blocos permitidos a partir de contracts/cms-contracts.ts;
- inserir, reordenar e remover blocos;
- inspector lateral com props validadas por Zod;
- preview desktop/tablet/mobile;
- rascunho local em memória ou storage explicitamente demonstrativo.

Fora de escopo:
- templates globais, theme builder, dynamic tags, animações avançadas e marketplace.

Aceite:
- nenhum HTML/JS arbitrário;
- teclado e foco funcionam;
- testes de validação e fluxo principal;
- boundary documentado.
```

### 4.2 SupportCandy → Central de atendimento

```text
Crie uma central de solicitações nativa para o Culturali.

Escopo:
- criar solicitação com categoria, prioridade e descrição;
- listar, filtrar e alterar status;
- histórico de mensagens;
- estado demonstrativo em memória, sem envio de e-mail real.

Fora de escopo:
- SLA real, anexos, automações e integração de e-mail.

Aceite:
- autorização por papel no BFF quando existir;
- nenhum dado pessoal em log;
- testes de transição de status.
```

### 4.3 Joinchat → Contato contextual

```text
Crie um CTA de contato contextual para agentes e projetos culturais.

Escopo:
- botão flutuante ou inline;
- mensagem pré-preenchida com nome do projeto;
- confirmação explícita antes de abrir WhatsApp;
- fallback para formulário interno.

Fora de escopo:
- rastreamento de conversa, chatbot e importação de contatos.

Aceite:
- consentimento visível;
- sem abrir janela externa automaticamente;
- acessível por teclado.
```

### 4.4 Yoast SEO → Painel SEO por página

```text
Implemente um painel de SEO por página no Culturali Studio.

Escopo:
- meta title, meta description, canonical, OG image e noindex;
- contadores e validação de tamanho;
- preview de resultado de busca;
- persistência apenas quando houver BFF/DB autorizado.

Fora de escopo:
- sitemap automático, redirects e schema avançado sem decisão de renderização.

Aceite:
- schemas Zod;
- nenhuma promessa de indexação;
- estados inválidos claros.
```

### 4.5 Fluent Forms → Form builder nativo

```text
Crie um construtor de formulários mínimo no Culturali.

Escopo:
- campos nome, e-mail, mensagem e consentimento;
- validação Zod e mensagens em pt-BR;
- preview e estado de envio;
- sem envio real até existir BFF autorizado.

Fora de escopo:
- upload, pagamentos, integrações e automações.

Aceite:
- labels, erros e foco acessíveis;
- nenhum dado persistido em servidor;
- testes de schema e componente.
```

### 4.6 Bookly → Agenda de serviços culturais

```text
Projete uma agenda de oficinas/serviços culturais inspirada em sistemas de reserva.

Escopo:
- serviço, data, horário e disponibilidade;
- criação/cancelamento demonstrativo;
- visão lista e calendário;
- sem pagamento e sem notificação real.

Fora de escopo:
- sincronização externa, fila de espera e cobrança.

Aceite:
- fuso e conflitos tratados;
- estados vazio/erro/sucesso;
- testes determinísticos de disponibilidade.
```

---

## 5. Checklist de aceite para qualquer criação

- [ ] A ferramenta foi tratada como referência, não como dependência.
- [ ] Nenhum código/assets do plugin original foi copiado.
- [ ] O escopo está alinhado a um módulo existente.
- [ ] Contratos e schemas foram definidos.
- [ ] UI segue o Design System e é responsiva.
- [ ] Acessibilidade por teclado foi verificada.
- [ ] Estados de erro/vazio/sucesso existem.
- [ ] Testes cobrem regra principal.
- [ ] Typecheck, testes e build passaram.
- [ ] Documento de evidência foi atualizado.
- [ ] Limitações e itens `BLOCKED` estão explícitos.
- [ ] Nenhum segredo, dado pessoal ou credencial foi exposto.

---

## 6. Não objetivos

- Reconstruir WordPress ou um marketplace de plugins.
- Executar PHP, MySQL, Apache ou plugins WordPress no navegador.
- Copiar layouts, textos, ícones ou CSS de temas/plugins licenciados.
- Integrar pagamento, e-mail, analytics ou WhatsApp reais sem gate específico.
- Declarar CMS, login, publicação ou SEO como produtivos sem BFF, banco, auth e testes end-to-end.

---

## 7. Relação com ADRs

- **ADR-0005:** Culturali Studio nativo; WordPress é referência.
- **ADR-0007:** autorização executável no BFF; esconder botão não é autorização.
- **ADR-0012:** WordPress não instalado neste ciclo.
- **ADR-0013:** Website/WordPress nunca acessam PostgreSQL do domínio diretamente.

## 8. Evidência

- Catálogo de origem: `src/modules/cms/catalog.ts`.
- Inventário e boundary: `docs/engineering/cms-studio/CMS-01-admin-catalogo-packsites.md`.
- Este documento é referência de criação; não implementa runtime WordPress.
