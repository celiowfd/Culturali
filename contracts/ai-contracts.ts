// Contratos de IA — Chiquitinho (AI-01) e curadoria (CUR-01).
// Ref: ADR-0006, Prompt Master AI-01/CUR-01. Tipos puros; implementação em src/modules/ai.

/** Estados de interação do agente. Não substituem estados de domínio da curadoria. */
export const AGENT_INTERACTION_STATES = [
  'IDLE',
  'LISTENING',
  'THINKING',
  'ANALYZING',
  'SUGGESTING',
  'PROCESSING',
  'REVIEWING',
  'WAITING_HUMAN',
  'APPROVED',
  'NEEDS_REVIEW',
  'ERROR',
] as const;

export type AgentInteractionState = (typeof AGENT_INTERACTION_STATES)[number];

export type ToolMode = 'read' | 'analysis' | 'write';
export type IntegrationStatus = 'NOT_CONNECTED' | 'BLOCKED' | 'CONNECTED';
export type RiskLevel = 'low' | 'medium' | 'high';

export type AgentCapabilityId =
  | 'conversation.ui'
  | 'profile.read'
  | 'project.read'
  | 'project.suggest'
  | 'opportunity.analyze'
  | 'evidence.metadata'
  | 'portfolio.suggest'
  | 'curation.read'
  | 'curation.review';

export interface AgentCapability {
  id: AgentCapabilityId;
  enabled: boolean;
  mode: ToolMode;
  requiresHumanGate: boolean;
}

export interface AgentTool {
  name: string;
  mode: ToolMode;
  enabled: boolean;
  description: string;
}

export interface AgentMemoryPolicy {
  persistConversation: boolean;
  retention: 'session' | 'policy-defined';
  storesPersonalData: boolean;
  allowsCrossUserContext: false;
}

export interface AgentPrivacyPolicy {
  publicOutputOnly: boolean;
  requiresSourceReferences: boolean;
  blocksPrivateFields: true;
}

export interface HumanGatePolicy {
  beforeWriteTools: boolean;
  beforePublication: boolean;
  beforeRealModelInvocation: boolean;
}

export interface OutputSchema {
  version: number;
  name: 'ai_response';
}

export interface AgentRegistryEntry {
  id: 'chiquitinho';
  name: string;
  publicRole: string;
  language: 'pt-BR';
  integrationStatus: IntegrationStatus;
  capabilities: AgentCapability[];
  allowedTools: AgentTool[];
  permissions: string[];
  contexts: string[];
  memoryPolicy: AgentMemoryPolicy;
  privacyPolicy: AgentPrivacyPolicy;
  riskLevel: RiskLevel;
  humanGate: HumanGatePolicy;
  audit: { enabled: boolean; redactPersonalData: boolean };
  outputSchema: OutputSchema;
}

export interface AIRun {
  id: string;
  conversationId: string;
  userId: string;
  agentId: AgentRegistryEntry['id'];
  modelIdentifier: string | null;
  promptVersion: string | null;
  status: 'not_started' | 'running' | 'completed' | 'failed';
  riskLevel: RiskLevel;
  startedAt: string;
  completedAt: string | null;
  errorCode: string | null;
}

export interface AISourceReference {
  id: string;
  label: string;
  excerpt?: string;
  url?: string;
}

export interface AIResponse {
  analysis_type: 'conversation' | 'opportunity_fit' | 'profile' | 'portfolio' | 'curation_preview';
  status: 'needs_human_review' | 'completed' | 'refused' | 'error';
  summary: string;
  criteria: string[];
  evidence_references: AISourceReference[];
  missing_information: string[];
  recommendations: string[];
  fit_score: number | null;
  confidence: 'insufficient_data' | 'low' | 'medium' | 'high';
  warnings: string[];
  requires_human_review: boolean;
}

export interface AIToolExecution {
  id: string;
  runId: string;
  toolName: string;
  mode: ToolMode;
  allowed: boolean;
  reason?: string;
  executedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  state: AgentInteractionState;
  sources: AISourceReference[];
  demo: boolean;
  createdAt: string;
}
