import type { AgentRegistryEntry } from '@contracts/ai-contracts';

export const DEMO_NOTICE = 'Modo demonstrativo — nenhum modelo de IA foi consultado.';

export const CHIQUITINHO_AGENT: AgentRegistryEntry = {
  id: 'chiquitinho',
  name: 'Chiquitinho',
  publicRole: 'Agente Cultural Inteligente',
  language: 'pt-BR',
  integrationStatus: 'NOT_CONNECTED',
  capabilities: [
    { id: 'conversation.ui', enabled: true, mode: 'analysis', requiresHumanGate: false },
    { id: 'profile.read', enabled: false, mode: 'read', requiresHumanGate: true },
    { id: 'project.read', enabled: false, mode: 'read', requiresHumanGate: true },
    { id: 'project.suggest', enabled: false, mode: 'analysis', requiresHumanGate: true },
    { id: 'opportunity.analyze', enabled: false, mode: 'analysis', requiresHumanGate: true },
    { id: 'evidence.metadata', enabled: false, mode: 'read', requiresHumanGate: true },
    { id: 'portfolio.suggest', enabled: false, mode: 'analysis', requiresHumanGate: true },
    { id: 'curation.read', enabled: false, mode: 'read', requiresHumanGate: true },
    { id: 'curation.review', enabled: false, mode: 'analysis', requiresHumanGate: true },
  ],
  allowedTools: [
    { name: 'profile.read', mode: 'read', enabled: false, description: 'Ler perfil autorizado.' },
    { name: 'project.read', mode: 'read', enabled: false, description: 'Ler projeto autorizado.' },
    { name: 'opportunity.analyze', mode: 'analysis', enabled: false, description: 'Analisar edital com fontes.' },
    { name: 'curation.read', mode: 'read', enabled: false, description: 'Ler item de curadoria autorizado.' },
  ],
  permissions: [],
  contexts: ['dashboard', 'inscricoes'],
  memoryPolicy: {
    persistConversation: false,
    retention: 'session',
    storesPersonalData: false,
    allowsCrossUserContext: false,
  },
  privacyPolicy: {
    publicOutputOnly: true,
    requiresSourceReferences: true,
    blocksPrivateFields: true,
  },
  riskLevel: 'low',
  humanGate: {
    beforeWriteTools: true,
    beforePublication: true,
    beforeRealModelInvocation: true,
  },
  audit: { enabled: false, redactPersonalData: true },
  outputSchema: { version: 1, name: 'ai_response' },
};

export const QUICK_SUGGESTIONS = [
  'Analisar um documento',
  'Analisar um edital',
  'Organizar minha agenda',
  'Estruturar um projeto',
  'Melhorar meu portfólio',
  'Encontrar oportunidades',
] as const;
