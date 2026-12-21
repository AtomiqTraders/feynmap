import { DEMO_CASES } from "./demos";
import { DiagnosisResult, NodeStatus, PrereqNode } from "./types";

const STORAGE_KEY = "feynmap-active-session-v1";

export interface StudySession {
  problem: string;
  studentWork: string;
  diagnosis: DiagnosisResult;
  repairedIds: string[];
  updatedAt: number;
}

export function getDefaultSession(): StudySession {
  const demo = DEMO_CASES[0];
  return {
    problem: demo.problem,
    studentWork: demo.studentWork,
    diagnosis: demo.precomputed,
    repairedIds: [],
    updatedAt: Date.now(),
  };
}

export function loadSession(): StudySession {
  if (typeof window === "undefined") return getDefaultSession();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultSession();
    const parsed = JSON.parse(raw) as StudySession;
    if (!parsed?.diagnosis?.nodes?.length) return getDefaultSession();
    return {
      ...parsed,
      repairedIds: Array.isArray(parsed.repairedIds) ? parsed.repairedIds : [],
    };
  } catch {
    return getDefaultSession();
  }
}

export function saveSession(session: StudySession): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // ignore storage quota issues
  }
}

export function markNodeRepaired(nodeId: string): StudySession {
  const current = loadSession();
  const nextIds = current.repairedIds.includes(nodeId)
    ? current.repairedIds
    : [...current.repairedIds, nodeId];
  const updated: StudySession = {
    ...current,
    repairedIds: nextIds,
    updatedAt: Date.now(),
  };
  saveSession(updated);
  return updated;
}

export function getEffectiveStatus(
  node: PrereqNode,
  repairedIds: string[]
): NodeStatus {
  if (repairedIds.includes(node.id)) return "fixed";
  return node.status;
}
