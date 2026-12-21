"use client";
import { useSyncExternalStore } from "react";
import { saveSession } from "@/lib/session";
import { DiagnosisResult } from "@/lib/types";

export interface PhotoMeta {
  engine: string;
  notes: string;
  kb: number;
}

export interface WorkspaceState {
  subject: string;
  problem: string;
  studentWork: string;
  photoPreview: string | null;
  photoStatus: "idle" | "reading" | "done";
  photoMeta: PhotoMeta | null;
  photoError: string;
  photoBanner: boolean;
  mapStatus: "idle" | "building" | "done";
  mapError: string;
  mapBanner: boolean;
  lastMapTitle: string;
}

const INITIAL_STATE: WorkspaceState = {
  subject: "Physics",
  problem: "",
  studentWork: "",
  photoPreview: null,
  photoStatus: "idle",
  photoMeta: null,
  photoError: "",
  photoBanner: false,
  mapStatus: "idle",
  mapError: "",
  mapBanner: false,
  lastMapTitle: "",
};

let state: WorkspaceState = INITIAL_STATE;
const listeners = new Set<() => void>();

function emit(patch: Partial<WorkspaceState>) {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn());
}

export function useWorkspace(): WorkspaceState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => INITIAL_STATE
  );
}

export function updateCheckDraft(
  patch: Partial<Pick<WorkspaceState, "subject" | "problem" | "studentWork" | "mapError">>
) {
  emit(patch);
}

export function clearPhotoState() {
  emit({ photoPreview: null, photoStatus: "idle", photoMeta: null, photoError: "", photoBanner: false });
}

export function clearCheckWorkspace() {
  emit({
    problem: "",
    studentWork: "",
    photoPreview: null,
    photoStatus: "idle",
    photoMeta: null,
    photoError: "",
    photoBanner: false,
    mapError: "",
    mapStatus: "idle",
    mapBanner: false,
  });
}

export function dismissBanner(which: "photo" | "map") {
  emit(which === "photo" ? { photoBanner: false } : { mapBanner: false });
}

export async function runPhotoExtractJob(params: {
  base64: string;
  preview: string;
  kb: number;
  gradeLevel?: string;
}) {
  emit({
    photoPreview: params.preview,
    photoStatus: "reading",
    photoMeta: null,
    photoError: "",
    photoBanner: false,
  });

  try {
    const res = await fetch("/api/vision-extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        imageBase64: params.base64,
        mimeType: "image/jpeg",
        gradeLevel: params.gradeLevel || "",
      }),
    });
    const json = (await res.json()) as {
      subject?: string;
      problem?: string;
      studentWork?: string;
      visualNotes?: string;
      modelUsed?: string;
      error?: string;
    };
    if (!res.ok) throw new Error(json.error || "Could not read image.");

    const work =
      json.visualNotes && json.studentWork
        ? `${json.studentWork}\n\n[Diagram note: ${json.visualNotes}]`
        : json.studentWork || json.visualNotes || "";

    emit({
      subject: json.subject || state.subject,
      problem: json.problem || state.problem,
      studentWork: work || state.studentWork,
      photoMeta: { engine: json.modelUsed || "vision", notes: json.visualNotes || "", kb: params.kb },
      photoStatus: "done",
      photoBanner: typeof window !== "undefined" && window.location.pathname !== "/check",
      mapError: "",
    });
  } catch (err) {
    emit({
      photoStatus: "idle",
      photoError: err instanceof Error ? err.message : "Could not process photo.",
    });
  }
}

export async function runBuildMapJob(params: {
  subject: string;
  gradeLevel: string;
  problem: string;
  studentWork: string;
}): Promise<boolean> {
  if (!params.studentWork.trim()) {
    emit({ mapError: "Write a quick rough attempt or explanation first." });
    return false;
  }

  emit({ mapStatus: "building", mapError: "", mapBanner: false });
  try {
    const cleanLevel = params.gradeLevel.trim();
    const res = await fetch("/api/diagnose", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject: params.subject,
        gradeLevel: cleanLevel,
        problem: params.problem,
        studentWork: params.studentWork,
      }),
    });
    const json = (await res.json()) as DiagnosisResult & { error?: string };
    if (!res.ok) throw new Error(json.error || "Could not build map.");

    saveSession({
      gradeLevel: cleanLevel || json.gradeLevel,
      problem: params.problem.trim() || json.targetConcept,
      studentWork: params.studentWork.trim(),
      diagnosis: json,
      repairedIds: [],
      updatedAt: Date.now(),
    });

    const onCheck = typeof window !== "undefined" && window.location.pathname === "/check";
    emit({
      mapStatus: "done",
      lastMapTitle: json.misconceptionTitle || json.targetConcept,
      mapBanner: !onCheck,
    });
    return true;
  } catch (err) {
    emit({
      mapStatus: "idle",
      mapError: err instanceof Error ? err.message : "Something went wrong.",
    });
    return false;
  }
}
