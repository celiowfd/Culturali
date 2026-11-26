// Contratos de autorização — RBAC + ABAC.
// Ref: Architecture Master v4.0 §20, Prompt Master v6.0 §7.

export type Role = "VISITANTE" | "AGENTE" | "GESTOR" | "CURADOR" | "EDITOR" | "ADMIN" | "SUPER_ADMIN";

export interface AuthContext {
  userId: string;
  firebaseUid: string;
  role: Role;
  organizationId?: string;
  territoryId?: string;
}

export interface AccessDecision {
  allowed: boolean;
  reason?: string;
}
