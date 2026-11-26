// Contratos de domínio — Agente Cultural (AC-01).
// Ref: implementation_plan.md (Componente 2), Architecture Master v4.0 §40.

export type AgentType =
  | "ARTISTA"
  | "PRODUTOR"
  | "COLETIVO"
  | "EDUCADOR"
  | "GESTOR"
  | "OUTRO";

export type ProjectStatus =
  | "DRAFT"
  | "IN_REVIEW"
  | "PENDING_EVIDENCE"
  | "APPROVED"
  | "PUBLISHED";

export type CurationDecision = "NECESSITA_AJUSTES" | "REJEITADO" | "APROVADO";

export interface CulturalAgentProfile {
  id: string;
  firebaseUid: string;
  displayName: string;
  agentTypes: AgentType[];
  bio?: string;
  territory?: string;
  publicFields: string[];
  privateFields: string[];
  readinessScore: CulturalProfileReadinessScore;
  createdAt: string;
  updatedAt: string;
}

export interface CulturalProjectEntity {
  id: string;
  agentId: string;
  title: string;
  description?: string;
  status: ProjectStatus;
  evidenceIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SmartEvidenceUploadPayload {
  assetId: string;
  projectId?: string;
  consentGiven: boolean;
  rightsAssigned: boolean;
  thirdPartyData: boolean;
  publicAuthorization: boolean;
  metadata: Record<string, unknown>;
}

export interface CulturalProfileReadinessScore {
  identity: number; // 15%
  biography: number; // 10%
  history: number; // 15%
  projects: number; // 20%
  evidence: number; // 20%
  networks: number; // 5%
  partnerships: number; // 5%
  territory: number; // 5%
  complementary: number; // 5%
  total: number; // 0-100
}

export interface CurationDecisionRecord {
  id: string;
  agentId: string;
  curatorId: string;
  decision: CurationDecision;
  rationale: string;
  decidedAt: string;
}
