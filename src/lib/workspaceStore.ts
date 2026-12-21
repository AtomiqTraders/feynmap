"use client";
import { useSyncExternalStore } from "react";
import { BuildBlueprint, BuildLevel, saveBlueprint } from "@/lib/build";
import { LearnMode, LearnRoadmap, saveLearnRoadmap } from "@/lib/learn";
import { recordMiloAttempt } from "@/lib/progress";
import { markNodeRepaired, saveSession } from "@/lib/session";
import { DiagnosisResult, PrereqNode, TeachResponse } from "@/lib/types";

export interface PhotoMeta { engine: string; notes: string; kb: number; }
export interface ChatTurn { role: "student" | "milo"; text: string; response?: TeachResponse; }
export interface TeachThreadState {
  draft: string;
  turns: ChatTurn[];
  latestResult: TeachResponse | null;
  loading: boolean;
  error: string;
}
export const EMPTY_TEACH_THREAD: TeachThreadState = {
  draft: "", turns: [], latestResult: null, loading: false, error: "",
};

export interface WorkspaceState {
  subject: string; problem: string; studentWork: string;
  photoPreview: string | null; photoStatus: "idle" | "reading" | "done";
  photoMeta: PhotoMeta | null; photoError: string; photoBanner: boolean;
  mapStatus: "idle" | "building" | "done"; mapError: string; mapBanner: boolean; lastMapTitle: string;
  learnMode: LearnMode; learnTopic: string; learnSelfPath: string; learnSchoolDepth: string;
  learnStatus: "idle" | "building" | "done"; learnError: string; learnBanner: boolean;
  lastLearnId: string; lastLearnTitle: string;
  buildProject: string; buildLevel: BuildLevel; buildStack: string;
  buildStatus: "idle" | "building" | "done"; buildError: string; buildBanner: boolean;
  lastBuildId: string; lastBuildTitle: string;
  teachThreads: Record<string, TeachThreadState>;
  teachBusyLabel: string;
  teachBanner: { nodeId: string; label: string; passed: boolean } | null;
}

const INITIAL_STATE: WorkspaceState = {
  subject: "Physics", problem: "", studentWork: "",
  photoPreview: null, photoStatus: "idle", photoMeta: null, photoError: "", photoBanner: false,
  mapStatus: "idle", mapError: "", mapBanner: false, lastMapTitle: "",
  learnMode: "self-learner", learnTopic: "", learnSelfPath: "Basic to Master", learnSchoolDepth: "Core Basics",
  learnStatus: "idle", learnError: "", learnBanner: false, lastLearnId: "", lastLearnTitle: "",
  buildProject: "", buildLevel: "Beginner", buildStack: "",
  buildStatus: "idle", buildError: "", buildBanner: false, lastBuildId: "", lastBuildTitle: "",
  teachThreads: {}, teachBusyLabel: "", teachBanner: null,
};

let state: WorkspaceState = INITIAL_STATE;
const listeners = new Set<() => void>();
const emit = (patch: Partial<WorkspaceState>) => { state = { ...state, ...patch }; listeners.forEach((fn) => fn()); };

export function useWorkspace(): WorkspaceState {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => state, () => INITIAL_STATE);
}

export const updateCheckDraft = (p: Partial<Pick<WorkspaceState, "subject" | "problem" | "studentWork" | "mapError">>) => emit(p);
export const updateLearnDraft = (p: Partial<Pick<WorkspaceState, "learnMode" | "learnTopic" | "learnSelfPath" | "learnSchoolDepth" | "learnError">>) => emit(p);
export const updateBuildDraft = (p: Partial<Pick<WorkspaceState, "buildProject" | "buildLevel" | "buildStack" | "buildError">>) => emit(p);
export const clearPhotoState = () => emit({ photoPreview: null, photoStatus: "idle", photoMeta: null, photoError: "", photoBanner: false });
export const clearCheckWorkspace = () => emit({
  problem: "", studentWork: "", photoPreview: null, photoStatus: "idle", photoMeta: null,
  photoError: "", photoBanner: false, mapError: "", mapStatus: "idle", mapBanner: false,
});

export function dismissBanner(which: "photo" | "map" | "learn" | "build" | "teach") {
  if (which === "photo") emit({ photoBanner: false });
  else if (which === "map") emit({ mapBanner: false });
  else if (which === "learn") emit({ learnBanner: false });
  else if (which === "build") emit({ buildBanner: false });
  else emit({ teachBanner: null });
}

function patchTeach(key: string, patch: Partial<TeachThreadState>) {
  const prev = state.teachThreads[key] ?? EMPTY_TEACH_THREAD;
  emit({ teachThreads: { ...state.teachThreads, [key]: { ...prev, ...patch } } });
}
export const updateTeachDraft = (key: string, draft: string) => patchTeach(key, { draft, error: "" });
export const setTeachError = (key: string, error: string) => patchTeach(key, { error });
export const resetTeachThread = (key: string) => patchTeach(key, { ...EMPTY_TEACH_THREAD });

export async function runPhotoExtractJob(params: { base64: string; preview: string; kb: number; gradeLevel?: string }) {
  emit({ photoPreview: params.preview, photoStatus: "reading", photoMeta: null, photoError: "", photoBanner: false });
  try {
    const res = await fetch("/api/vision-extract", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageBase64: params.base64, mimeType: "image/jpeg", gradeLevel: params.gradeLevel || "" }),
    });
    const json = (await res.json()) as { subject?: string; problem?: string; studentWork?: string; visualNotes?: string; modelUsed?: string; error?: string };
    if (!res.ok) throw new Error(json.error || "Could not read image.");
    const work = json.visualNotes && json.studentWork ? `${json.studentWork}\n\n[Diagram note: ${json.visualNotes}]` : json.studentWork || json.visualNotes || "";
    emit({
      subject: json.subject || state.subject, problem: json.problem || state.problem, studentWork: work || state.studentWork,
      photoMeta: { engine: json.modelUsed || "vision", notes: json.visualNotes || "", kb: params.kb },
      photoStatus: "done", photoBanner: typeof window !== "undefined" && window.location.pathname !== "/check", mapError: "",
    });
  } catch (err) {
    emit({ photoStatus: "idle", photoError: err instanceof Error ? err.message : "Could not process photo." });
  }
}

export async function runBuildMapJob(params: { subject: string; gradeLevel: string; problem: string; studentWork: string }): Promise<boolean> {
  if (!params.studentWork.trim()) { emit({ mapError: "Write a quick rough attempt or explanation first." }); return false; }
  emit({ mapStatus: "building", mapError: "", mapBanner: false });
  try {
    const cleanLevel = params.gradeLevel.trim();
    const res = await fetch("/api/diagnose", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject: params.subject, gradeLevel: cleanLevel, problem: params.problem, studentWork: params.studentWork }),
    });
    const json = (await res.json()) as DiagnosisResult & { error?: string };
    if (!res.ok) throw new Error(json.error || "Could not build map.");
    saveSession({ gradeLevel: cleanLevel || json.gradeLevel, problem: params.problem.trim() || json.targetConcept, studentWork: params.studentWork.trim(), diagnosis: json, repairedIds: [], updatedAt: Date.now() });
    emit({ mapStatus: "done", lastMapTitle: json.misconceptionTitle || json.targetConcept, mapBanner: typeof window !== "undefined" && window.location.pathname !== "/check" });
    return true;
  } catch (err) {
    emit({ mapStatus: "idle", mapError: err instanceof Error ? err.message : "Something went wrong." });
    return false;
  }
}

export async function runLearnJob(params: { topic: string; mode: LearnMode; gradeLevel?: string; targetDepth?: string }): Promise<string | null> {
  const t = params.topic.trim();
  if (!t) { emit({ learnError: "Type any topic you want to learn first." }); return null; }
  emit({ learnStatus: "building", learnError: "", learnBanner: false });
  try {
    const res = await fetch("/api/learn", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic: t, mode: params.mode, gradeLevel: params.mode === "school" ? params.gradeLevel || "" : "", targetDepth: params.targetDepth || "" }),
    });
    const json = (await res.json()) as { roadmap?: LearnRoadmap; error?: string };
    if (!res.ok || !json.roadmap) throw new Error(json.error || "Could not build roadmap.");
    const saved = saveLearnRoadmap(json.roadmap);
    emit({ learnStatus: "done", lastLearnId: saved.id, lastLearnTitle: saved.topic, learnBanner: typeof window !== "undefined" && window.location.pathname !== "/learn" });
    return saved.id;
  } catch (err) {
    emit({ learnStatus: "idle", learnError: err instanceof Error ? err.message : "Something went wrong." });
    return null;
  }
}

export async function runBuildJob(params: { project: string; level: BuildLevel; stackInput: string }): Promise<string | null> {
  const p = params.project.trim();
  if (!p) { emit({ buildError: "Describe what you want to build first." }); return null; }
  emit({ buildStatus: "building", buildError: "", buildBanner: false });
  try {
    const res = await fetch("/api/build", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ project: p, level: params.level, stackInput: params.stackInput }),
    });
    const json = (await res.json()) as { blueprint?: BuildBlueprint; error?: string };
    if (!res.ok || !json.blueprint) throw new Error(json.error || "Could not build blueprint.");
    const saved = saveBlueprint(json.blueprint);
    emit({ buildStatus: "done", lastBuildId: saved.id, lastBuildTitle: saved.project, buildBanner: typeof window !== "undefined" && window.location.pathname !== "/build" });
    return saved.id;
  } catch (err) {
    emit({ buildStatus: "idle", buildError: err instanceof Error ? err.message : "Failed." });
    return null;
  }
}

export async function runTeachJob(params: { key: string; node: PrereqNode; subject: string; gradeLevel: string; explanation: string }): Promise<TeachResponse | null> {
  const clean = params.explanation.trim();
  if (!clean) return null;
  const cur = state.teachThreads[params.key] ?? EMPTY_TEACH_THREAD;
  const history = cur.turns.map((t) => ({ role: t.role, text: t.text }));
  patchTeach(params.key, { loading: true, error: "" });
  emit({ teachBusyLabel: params.node.label, teachBanner: null });
  try {
    const res = await fetch("/api/teach", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ node: params.node, gradeLevel: params.gradeLevel, explanation: clean, history }),
    });
    const json = (await res.json()) as TeachResponse & { error?: string };
    if (!res.ok) throw new Error(json.error || "Milo could not respond.");
    const latest = state.teachThreads[params.key] ?? EMPTY_TEACH_THREAD;
    patchTeach(params.key, {
      turns: [...latest.turns, { role: "student", text: clean }, { role: "milo", text: json.miloReply, response: json }],
      latestResult: json, draft: "", loading: false, error: "",
    });
    recordMiloAttempt({ nodeId: params.node.id, nodeLabel: params.node.label, subject: params.subject, masteryScore: json.masteryScore, passed: json.transferPassed });
    if (json.transferPassed) markNodeRepaired(params.node.id);
    emit({
      teachBusyLabel: "",
      teachBanner: typeof window !== "undefined" && window.location.pathname !== "/teach"
        ? { nodeId: params.node.id, label: params.node.label, passed: json.transferPassed } : null,
    });
    return json;
  } catch (err) {
    patchTeach(params.key, { loading: false, error: err instanceof Error ? err.message : "Something went wrong." });
    emit({ teachBusyLabel: "" });
    return null;
  }
}
