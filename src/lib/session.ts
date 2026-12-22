import { DEMO_CASES } from "./demos";
import { normalizeDiagnosis } from "./diagnosis";
import { DiagnosisResult, NodeStatus, PrereqNode } from "./types";

const STORAGE_KEY = "feynmap-active-session-v1";
const JOURNAL_KEY = "feynmap-study-journal-v1";
const MAX_JOURNAL_ITEMS = 12;

export interface StudySession {
  id: string;
  gradeLevel?: string;
  problem: string;
  studentWork: string;
  diagnosis: DiagnosisResult;
  repairedIds: string[];
  updatedAt: number;
}

function makeSessionId(diagnosis: DiagnosisResult, problem: string): string {
  const seed = `${diagnosis.subject}|${diagnosis.misconceptionTitle}|${problem}`.toLowerCase();
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return `sess-${hash.toString(36)}`;
}

export function getDefaultSession(): StudySession {
  const demo = DEMO_CASES[0];
  return {
    id: makeSessionId(demo.precomputed, demo.problem),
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
    const parsed = JSON.parse(raw) as Partial<StudySession>;
    const diagnosis = normalizeDiagnosis(parsed?.diagnosis);
    if (!diagnosis) return getDefaultSession();
    const problem = parsed.problem ?? diagnosis.targetConcept;
    return {
      id: parsed.id || makeSessionId(diagnosis, problem),
      gradeLevel: parsed.gradeLevel ?? diagnosis.gradeLevel ?? "",
      problem,
      studentWork: parsed.studentWork ?? "",
      diagnosis,
      repairedIds: Array.isArray(parsed.repairedIds) ? parsed.repairedIds : [],
      updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return getDefaultSession();
  }
}

export function loadJournal(): StudySession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(JOURNAL_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw) as StudySession[];
    if (!Array.isArray(list)) return [];
    return list.flatMap((s) => {
      const diagnosis = normalizeDiagnosis(s?.diagnosis);
      return diagnosis ? [{ ...s, diagnosis, repairedIds: Array.isArray(s.repairedIds) ? s.repairedIds : [] }] : [];
    });
  } catch {
    return [];
  }
}

function writeJournal(list: StudySession[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(JOURNAL_KEY, JSON.stringify(list.slice(0, MAX_JOURNAL_ITEMS)));
  } catch {
    // ignore storage quota errors
  }
}

export function saveSession(session: Omit<StudySession, "id"> & { id?: string }): StudySession {
  const normalized: StudySession = {
    ...session,
    id: session.id || makeSessionId(session.diagnosis, session.problem),
    repairedIds: Array.isArray(session.repairedIds) ? session.repairedIds : [],
    updatedAt: session.updatedAt || Date.now(),
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // ignore storage quota errors
    }
    const existing = loadJournal().filter((item) => item.id !== normalized.id);
    writeJournal([normalized, ...existing]);
  }
  return normalized;
}

export function activateJournalSession(id: string): StudySession | null {
  const match = loadJournal().find((item) => item.id === id);
  if (!match) return null;
  return saveSession({ ...match, updatedAt: Date.now() });
}

export function deleteJournalEntry(id: string): StudySession[] {
  const next = loadJournal().filter((item) => item.id !== id);
  writeJournal(next);
  return next;
}

export function markNodeRepaired(nodeId: string): StudySession {
  const current = loadSession();
  const nextIds = current.repairedIds.includes(nodeId)
    ? current.repairedIds
    : [...current.repairedIds, nodeId];
  return saveSession({
    ...current,
    repairedIds: nextIds,
    updatedAt: Date.now(),
  });
}

export function getEffectiveStatus(
  node: PrereqNode,
  repairedIds: string[]
): NodeStatus {
  if (repairedIds.includes(node.id)) return "fixed";
  return node.status;
}

export function resetDemoState(): StudySession {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(JOURNAL_KEY);
      window.localStorage.removeItem("feynmap-grade-level-v1");
    } catch {
      // ignore storage errors
    }
  }
  return getDefaultSession();
}
