import { DiagnosisResult, PrereqNode } from "./types";
import { loadSession, saveSession, StudySession } from "./session";

export type BuildLevel = "Beginner" | "Intermediate" | "Builder";
export type BuildStage = "Setup" | "Core" | "Polish" | "Ship";

export interface BuildMilestone extends PrereqNode {
  order: number;
  stage: BuildStage;
  estimatedTime: string;
  conceptsNeeded: string;
  howToBuild: string;
  starterSnippet: string;
  pitfall: string;
}

export interface BuildBlueprint {
  id: string;
  sessionId: string;
  project: string;
  level: BuildLevel;
  stackInput: string;
  overview: string;
  architecture: string;
  stack: string[];
  milestones: BuildMilestone[];
  completedIds: string[];
  updatedAt: number;
}
const KEY = "feynmap-build-v1";
const ACT = "feynmap-build-active-v1";

export const BUILD_STARTERS: { project: string; level: BuildLevel; stack: string }[] = [
  { project: "Python Telegram Alert Bot", level: "Beginner", stack: "Python" },
  { project: "Algo Trading Backtester", level: "Intermediate", stack: "Python + Pandas" },
  { project: "AI Flashcard Web App", level: "Intermediate", stack: "Next.js" },
  { project: "CLI Expense Tracker", level: "Beginner", stack: "Python / Node" },
];

export const loadBlueprints = (): BuildBlueprint[] => {
  if (typeof window === "undefined") return [];
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || "[]") as BuildBlueprint[];
    return Array.isArray(p) ? p.filter((b) => b?.milestones?.length) : [];
  } catch { return []; }
};

export const saveBlueprint = (bp: BuildBlueprint) => {
  const n = [bp, ...loadBlueprints().filter((b) => b.id !== bp.id)].slice(0, 10);
  try { localStorage.setItem(KEY, JSON.stringify(n)); localStorage.setItem(ACT, bp.id); } catch {}
  return bp;
};
export const deleteBlueprint = (id: string) => {
  const n = loadBlueprints().filter((b) => b.id !== id);
  try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {}
  return n;
};

export const setActiveBlueprintId = (id: string) => {
  try { localStorage.setItem(ACT, id); } catch {}
};

export const getActiveBlueprint = (id?: string | null) => {
  const all = loadBlueprints();
  if (!all.length) return null;
  const t = id || (typeof window !== "undefined" ? localStorage.getItem(ACT) : null);
  return all.find((b) => b.id === t) ?? all[0];
};

export const syncBlueprintProgress = (bp: BuildBlueprint): BuildBlueprint => {
  const s = loadSession();
  if (s.id !== bp.sessionId) return bp;
  const merged = Array.from(new Set([...bp.completedIds, ...s.repairedIds]));
  return merged.length === bp.completedIds.length
    ? bp
    : saveBlueprint({ ...bp, completedIds: merged, updatedAt: Date.now() });
};

export const activateBlueprintAsSession = (bp: BuildBlueprint, focusId?: string): StudySession => {
  const activeId = focusId || bp.milestones[0]?.id || "m-1";
  const nodes: PrereqNode[] = bp.milestones.map((m, i) => ({
    ...m,
    status: m.id === activeId ? "root" : bp.completedIds.includes(m.id) ? "mastered" : "shaky",
    level: Math.min(2, Math.floor((i * 3) / Math.max(1, bp.milestones.length))),
  }));
  const edges = bp.milestones.slice(1).map((m, i) => ({
    id: `e-${bp.milestones[i].id}-${m.id}`,
    source: bp.milestones[i].id,
    target: m.id,
    relation: "feeds" as const,
  }));
  const diagnosis: DiagnosisResult = {
    subject: bp.project,
    targetConcept: `${bp.project} (${bp.level})`,
    misconceptionTitle: `Build Blueprint: ${bp.project}`,
    misconceptionCategory: "Missing Prerequisite",
    rootCauseNodeId: activeId,
    diagnosisSummary: bp.overview,
    cognitiveLoadNote: bp.architecture,
    recommendedPhetSlug: null,
    gradeLevel: `Builder (${bp.level})`,
    nodes,
    edges,
  };
  return saveSession({
    id: bp.sessionId,
    gradeLevel: diagnosis.gradeLevel,
    problem: `Build Project: ${bp.project}`,
    studentWork: bp.architecture,
    diagnosis,
    repairedIds: bp.completedIds,
    updatedAt: Date.now(),
  });
};
