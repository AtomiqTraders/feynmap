export type NodeStatus = "root" | "shaky" | "fixed" | "mastered";

export type SandboxType = "chain-rule" | "projectile" | "recursion" | "bayes" | null;

export interface PrereqNode {
  id: string;
  label: string;
  summary: string;
  status: NodeStatus;
  level: number; // 0 = foundational prerequisite, higher = target skill
  misconception: string | null;
  miloBelief: string; // What Milo currently believes on this node
  transferProblem: string; // Fresh check Milo attempts using only what you teach
  expectedPrinciple: string; // Core rule Milo must learn to pass
  sandboxType?: SandboxType;
  phetSlug?: string | null;
  videoQuery?: string;
}

export interface PrereqEdge {
  id: string;
  source: string; // prerequisite node id
  target: string; // dependent concept node id
  relation: string;
}

export interface DiagnosisResult {
  subject: string;
  targetConcept: string;
  misconceptionTitle: string;
  misconceptionCategory:
    | "Overgeneralization"
    | "Missing Prerequisite"
    | "Procedural Slip"
    | "Causal Confusion"
    | "Boundary Blindspot";
  rootCauseNodeId: string;
  diagnosisSummary: string;
  cognitiveLoadNote: string;
  nodes: PrereqNode[];
  edges: PrereqEdge[];
  recommendedPhetSlug?: string | null;
  gradeLevel?: string;
  modelUsed?: string;
}

export interface DemoCase {
  id: string;
  subject: string;
  badge: string;
  problem: string;
  studentWork: string;
  precomputed: DiagnosisResult;
}

export interface MentalModelDiff {
  understood: string[];
  missing: string[];
  contradictions: string[];
}

export interface TeachResponse {
  miloReply: string;
  transferAttempt: string;
  transferPassed: boolean;
  failureTrace: string | null;
  diff: MentalModelDiff;
  masteryScore: number; // 0-100
  modelUsed?: string;
}
