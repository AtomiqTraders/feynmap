import { DiagnosisResult, PrereqNode } from "./types";
import { loadSession, saveSession, StudySession } from "./session";

export type LearnMode = "self-learner" | "school";
export type LearnStage = "Basic" | "Intermediate" | "Advanced" | "Master";

export interface LearnStep extends PrereqNode {
  order: number;
  stage: LearnStage;
  estimatedTime: string;
  howToApproach: string;
  practiceTask: string;
  prerequisites: string[];
}

export interface LearnRoadmap {
  id: string;
  sessionId: string;
  topic: string;
  mode: LearnMode;
  levelLabel: string;
  overview: string;
  approachStrategy: string;
  recommendedPhetSlug?: string | null;
  steps: LearnStep[];
  edges: {
    id: string;
    source: string;
    target: string;
    relation: "blocks" | "feeds" | "supports";
  }[];
  completedStepIds: string[];
  updatedAt: number;
}

const ROADMAPS_KEY = "feynmap-learn-roadmaps-v1";
const ACTIVE_KEY = "feynmap-active-learn-id-v1";

export const LEARNING_STARTERS: {
  topic: string;
  mode: LearnMode;
  levelLabel: string;
  tag: string;
}[] = [
  { topic: "AI Agents & Tool Calling", mode: "self-learner", levelLabel: "Basic to Master", tag: "Self-Learner" },
  { topic: "Algorithmic Trading & Risk", mode: "self-learner", levelLabel: "Basic to Master", tag: "Self-Learner" },
  { topic: "Python Automation & APIs", mode: "self-learner", levelLabel: "Basic to Master", tag: "Self-Learner" },
  { topic: "Electricity & Ohm's Law", mode: "school", levelLabel: "Class 10", tag: "School" },
  { topic: "Fractions & Ratios", mode: "school", levelLabel: "Class 6", tag: "School" },
];

export function loadLearnRoadmaps(): LearnRoadmap[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(ROADMAPS_KEY) || "[]") as LearnRoadmap[];
    return Array.isArray(parsed) ? parsed.filter((r) => r?.steps?.length) : [];
  } catch {
    return [];
  }
}

export function saveLearnRoadmap(roadmap: LearnRoadmap): LearnRoadmap {
  const next = [roadmap, ...loadLearnRoadmaps().filter((r) => r.id !== roadmap.id)].slice(0, 10);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(ROADMAPS_KEY, JSON.stringify(next));
      window.localStorage.setItem(ACTIVE_KEY, roadmap.id);
    } catch {}
  }
  return roadmap;
}

export function deleteLearnRoadmap(id: string): LearnRoadmap[] {
  const next = loadLearnRoadmaps().filter((r) => r.id !== id);
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(ROADMAPS_KEY, JSON.stringify(next)); } catch {}
  }
  return next;
}

export function getActiveLearnRoadmap(): LearnRoadmap | null {
  const all = loadLearnRoadmaps();
  if (!all.length) return null;
  if (typeof window === "undefined") return all[0];
  const id = window.localStorage.getItem(ACTIVE_KEY);
  return all.find((r) => r.id === id) ?? all[0];
}

export function setActiveLearnRoadmapId(id: string): void {
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(ACTIVE_KEY, id); } catch {}
  }
}

export function syncRoadmapProgressFromSession(roadmap: LearnRoadmap): LearnRoadmap {
  const session = loadSession();
  if (session.id !== roadmap.sessionId) return roadmap;
  const merged = Array.from(new Set([...roadmap.completedStepIds, ...session.repairedIds]));
  if (merged.length === roadmap.completedStepIds.length) return roadmap;
  return saveLearnRoadmap({ ...roadmap, completedStepIds: merged, updatedAt: Date.now() });
}

export function activateRoadmapAsStudySession(roadmap: LearnRoadmap, focusStepId?: string): StudySession {
  const activeStepId = focusStepId || roadmap.steps[0]?.id || "step-1";
  const nodes: PrereqNode[] = roadmap.steps.map((s, idx) => ({
    id: s.id,
    label: s.label,
    summary: s.summary,
    status: s.id === activeStepId ? "root" : roadmap.completedStepIds.includes(s.id) ? "mastered" : "shaky",
    level: Math.min(2, Math.floor((idx * 3) / Math.max(1, roadmap.steps.length))),
    misconception: s.misconception,
    miloBelief: s.miloBelief,
    transferProblem: s.transferProblem,
    expectedPrinciple: s.expectedPrinciple,
    videoQuery: s.videoQuery,
    phetSlug: s.phetSlug ?? roadmap.recommendedPhetSlug ?? null,
    sandboxType: s.sandboxType ?? null,
  }));

  const diagnosis: DiagnosisResult = {
    subject: roadmap.topic,
    targetConcept: `${roadmap.topic} (${roadmap.levelLabel})`,
    misconceptionTitle: `Learn Roadmap: ${roadmap.topic}`,
    misconceptionCategory: "Missing Prerequisite",
    rootCauseNodeId: activeStepId,
    diagnosisSummary: roadmap.overview,
    cognitiveLoadNote: roadmap.approachStrategy,
    recommendedPhetSlug: roadmap.recommendedPhetSlug ?? null,
    gradeLevel: roadmap.mode === "self-learner" ? `Self-Learner (${roadmap.levelLabel})` : roadmap.levelLabel,
    nodes,
    edges: roadmap.edges,
  };

  return saveSession({
    id: roadmap.sessionId,
    gradeLevel: diagnosis.gradeLevel,
    problem: `Learning Roadmap: ${roadmap.topic} (${roadmap.levelLabel})`,
    studentWork: roadmap.approachStrategy,
    diagnosis,
    repairedIds: roadmap.completedStepIds,
    updatedAt: Date.now(),
  });
}
