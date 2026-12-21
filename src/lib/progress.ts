import { loadJournal, loadSession } from "./session";
import { loadLearnRoadmaps, LearnRoadmap } from "./learn";
import { loadBlueprints, BuildBlueprint } from "./build";

export interface MiloAttempt {
  id: string;
  nodeId: string;
  nodeLabel: string;
  subject: string;
  masteryScore: number;
  passed: boolean;
  at: number;
}

export interface LearnerProfile {
  name: string;
  goal: string;
}

const LOG_KEY = "feynmap-milo-log-v1";
const PROF_KEY = "feynmap-profile-v1";

export const loadProfile = (): LearnerProfile => {
  if (typeof window === "undefined") return { name: "", goal: "" };
  try {
    const p = JSON.parse(localStorage.getItem(PROF_KEY) || "{}") as Partial<LearnerProfile>;
    return { name: p.name || "", goal: p.goal || "" };
  } catch { return { name: "", goal: "" }; }
};

export const saveProfile = (p: LearnerProfile) => {
  try { localStorage.setItem(PROF_KEY, JSON.stringify(p)); } catch {}
  return p;
};
export const loadMiloLog = (): MiloAttempt[] => {
  if (typeof window === "undefined") return [];
  try {
    const arr = JSON.parse(localStorage.getItem(LOG_KEY) || "[]") as MiloAttempt[];
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
};

export const recordMiloAttempt = (entry: Omit<MiloAttempt, "id" | "at">) => {
  if (typeof window === "undefined") return;
  const item: MiloAttempt = { ...entry, id: `m-${Date.now()}`, at: Date.now() };
  const next = [item, ...loadMiloLog()].slice(0, 40);
  try { localStorage.setItem(LOG_KEY, JSON.stringify(next)); } catch {}
};

const TIERS = [
  { lv: 1, min: 0, next: 150, title: "Curious Explorer" },
  { lv: 2, min: 150, next: 400, title: "Pattern Spotter" },
  { lv: 3, min: 400, next: 800, title: "Concept Architect" },
  { lv: 4, min: 800, next: 1400, title: "Feynman Mentor" },
  { lv: 5, min: 1400, next: 2200, title: "First-Principles Master" },
];
export interface LearnerSnapshot {
  profile: LearnerProfile;
  gradeLevel: string;
  level: number;
  title: string;
  xp: number;
  nextXp: number;
  levelPct: number;
  verdict: string;
  verifiedCount: number;
  avgMastery: number;
  improvementDelta: number | null;
  attempts: MiloAttempt[];
  builds: BuildBlueprint[];
  roadmaps: LearnRoadmap[];
  checkedCount: number;
}

export function getLearnerSnapshot(): LearnerSnapshot {
  const profile = loadProfile();
  const gradeLevel = typeof window !== "undefined" ? localStorage.getItem("feynmap-grade-level-v1") || "" : "";
  const attempts = loadMiloLog();
  const builds = loadBlueprints();
  const roadmaps = loadLearnRoadmaps();
  const journal = loadJournal();
  const cur = loadSession();

  const verified = new Set<string>();
  [cur, ...journal].forEach((s) => s.repairedIds.forEach((n) => verified.add(`${s.id}:${n}`)));
  roadmaps.forEach((r) => r.completedStepIds.forEach((n) => verified.add(`${r.sessionId}:${n}`)));
  builds.forEach((b) => b.completedIds.forEach((n) => verified.add(`${b.sessionId}:${n}`)));

  const verifiedCount = verified.size;
  const avgMastery = attempts.length
    ? Math.round(attempts.reduce((a, b) => a + b.masteryScore, 0) / attempts.length)
    : verifiedCount > 0 ? 85 : 0;

  let improvementDelta: number | null = null;
  if (attempts.length >= 2) {
    const rev = [...attempts].reverse();
    const mid = Math.floor(rev.length / 2);
    const early = rev.slice(0, mid).reduce((a, b) => a + b.masteryScore, 0) / mid;
    const recent = rev.slice(mid).reduce((a, b) => a + b.masteryScore, 0) / (rev.length - mid);
    improvementDelta = Math.round(recent - early);
  }

  const xp = verifiedCount * 100 + attempts.length * 20 + Math.round(avgMastery * 1.5) + (builds.length + roadmaps.length) * 15;
  const tier = [...TIERS].reverse().find((t) => xp >= t.min) ?? TIERS[0];
  const levelPct = Math.min(100, Math.max(6, Math.round(((xp - tier.min) / Math.max(1, tier.next - tier.min)) * 100)));

  const verdict =
    verifiedCount === 0 && attempts.length === 0
      ? "Teach me your first concept or milestone and I'll start tracking your mastery level!"
      : avgMastery >= 85
      ? `Your explanations are super crisp (${avgMastery}% avg). You break ideas down without hiding behind jargon.`
      : improvementDelta !== null && improvementDelta > 0
      ? `Nice jump! Your recent teach-backs are up +${improvementDelta}%—keep testing edge cases with me.`
      : `Solid momentum with ${verifiedCount} verified concept${verifiedCount === 1 ? "" : "s"}. One more Milo test pushes you closer to Level ${Math.min(5, tier.lv + 1)}.`;

  return {
    profile, gradeLevel, level: tier.lv, title: tier.title, xp, nextXp: tier.next,
    levelPct, verdict, verifiedCount, avgMastery, improvementDelta,
    attempts, builds, roadmaps, checkedCount: journal.length,
  };
}
