// Contrato de Reality Boundary.
// Ref: Prompt Master v6.0 §25, Architecture Master v4.0 §36.

export type ComponentState =
  | "UNKNOWN"
  | "SPECIFIED"
  | "PLANNED"
  | "IMPLEMENTED"
  | "TESTED"
  | "CONFIGURED"
  | "HEALTHY"
  | "ACTIVE"
  | "PRODUCTION_VERIFIED"
  | "DEGRADED"
  | "BLOCKED"
  | "OFFLINE";

export interface RealityBoundaryEntry {
  component: string;
  version: string;
  environment: string;
  state: ComponentState;
  evidence: string;
  timestamp: string;
  test: string;
  result: string;
  limitations: string;
}
