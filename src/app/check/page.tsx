"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PhotoExtractor } from "@/components/PhotoExtractor";
import { DEMO_CASES } from "@/lib/demos";
import {
  clearCheckWorkspace,
  dismissBanner,
  runBuildMapJob,
  updateCheckDraft,
  useWorkspace,
} from "@/lib/workspaceStore";

const LEVEL_PRESETS = [
  "Class 1–5", "Class 6–8", "Class 9–10", "Class 11–12", "College / Uni", "Self-Learner",
];
const LEVEL_STORAGE_KEY = "feynmap-grade-level-v1";

export default function CheckPage() {
  const router = useRouter();
  const ws = useWorkspace();
  const [gradeLevel, setGradeLevel] = useState("");

  useEffect(() => {
    dismissBanner("photo");
    try {
      const saved = window.localStorage.getItem(LEVEL_STORAGE_KEY);
      if (saved) setGradeLevel(saved);
    } catch {}
  }, []);

  const updateGradeLevel = (val: string) => {
    setGradeLevel(val);
    try { window.localStorage.setItem(LEVEL_STORAGE_KEY, val); } catch {}
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await runBuildMapJob({
      subject: ws.subject,
      gradeLevel,
      problem: ws.problem,
      studentWork: ws.studentWork,
    });
    if (ok && typeof window !== "undefined" && window.location.pathname === "/check") {
      router.push("/map");
    }
  };

  const loading = ws.mapStatus === "building";
  const hasDraft = Boolean(ws.problem || ws.studentWork || ws.photoPreview);

  return (
    <AppShell subtitle="Check" accent="blue" graphPaper>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="min-w-0 space-y-5 lg:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
                No grades · Calibrated to your level
              </p>
              <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                <span className="marker-highlight" style={{ "--marker-color": "#2B3CF0" } as React.CSSProperties}>Check</span>{" "}
                an Idea
              </h1>
            </div>
            {hasDraft && !loading && (
              <button
                type="button"
                onClick={clearCheckWorkspace}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-display text-xs font-bold text-[var(--ink-muted)] hover:border-[var(--ink-primary)] hover:text-[var(--ink-primary)]"
              >
                <RotateCcw className="h-3 w-3" /> Clear
              </button>
            )}
          </div>

          {ws.mapStatus === "done" && ws.lastMapTitle && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#2ECC71] bg-[var(--node-fixed-soft)] px-4 py-3 text-xs">
              <span className="flex items-center gap-1.5 font-display font-extrabold text-[var(--node-fixed)]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Map ready: {ws.lastMapTitle}
              </span>
              <Link
                href="/map"
                onClick={() => dismissBanner("map")}
                className="inline-flex items-center gap-1 rounded-full bg-[#2ECC71] px-3.5 py-1.5 font-display text-xs font-extrabold text-[#181A2A]"
              >
                Open Map <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          <PhotoExtractor gradeLevel={gradeLevel} />

          <form onSubmit={handleAnalyze} className="space-y-4 rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label className="mb-1.5 block font-display text-xs font-extrabold uppercase tracking-wide">Subject</label>
                <input
                  value={ws.subject}
                  onChange={(e) => updateCheckDraft({ subject: e.target.value })}
                  placeholder="e.g., Math, Physics, Python, Forex"
                  className="w-full rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#2B3CF0]"
                />
              </div>
              <div className="min-w-0">
                <label className="mb-1.5 block font-display text-xs font-extrabold uppercase tracking-wide">Class / Standard / Level</label>
                <input
                  value={gradeLevel}
                  onChange={(e) => updateGradeLevel(e.target.value)}
                  placeholder="e.g., Class 4, 10th, AP Calc, College"
                  className="w-full rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#2B3CF0]"
                />
              </div>
            </div>

            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {LEVEL_PRESETS.map((preset) => {
                const active = gradeLevel.trim().toLowerCase() === preset.toLowerCase();
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => updateGradeLevel(preset)}
                    className={`shrink-0 rounded-full border px-3 py-1 font-mono text-[11px] font-bold transition ${
                      active
                        ? "border-[#2B3CF0] bg-[#2B3CF0] text-white"
                        : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-muted)] hover:border-[#2B3CF0] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>

            <div>
              <label className="mb-1.5 block font-display text-xs font-extrabold uppercase tracking-wide">
                Question or Topic <span className="font-sans font-normal normal-case text-[var(--ink-muted)]">(optional)</span>
              </label>
              <textarea
                rows={2}
                value={ws.problem}
                onChange={(e) => updateCheckDraft({ problem: e.target.value })}
                placeholder="Paste the problem prompt or concept..."
                className="w-full rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm outline-none focus:border-[#2B3CF0]"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-display text-xs font-extrabold uppercase tracking-wide">
                Your Attempt or Rough Explanation
              </label>
              <textarea
                rows={5}
                value={ws.studentWork}
                onChange={(e) => updateCheckDraft({ studentWork: e.target.value })}
                placeholder="Walk through how you solved it, or explain how you think it works..."
                className="w-full rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed outline-none focus:border-[#2B3CF0]"
              />
            </div>

            {ws.mapError && (
              <p className="rounded-xl border-2 border-[var(--node-root)]/40 bg-[var(--node-root-soft)] p-3 text-xs font-semibold text-[var(--node-root)]">
                {ws.mapError}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF7A1A] px-6 py-3.5 font-display text-sm font-extrabold text-[#181A2A] transition hover:brightness-105 disabled:opacity-60"
            >
              {loading ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Tracing prerequisites (safe to switch tabs)...</>
              ) : (
                <>Build My Prerequisite Map <ArrowRight className="h-4 w-4" /></>
              )}
            </button>
          </form>
        </div>

        <aside className="min-w-0 space-y-4 lg:col-span-5 lg:pt-2">
          <div className="rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
              <Sparkles className="h-3.5 w-3.5 text-[#2B3CF0]" /> Quick-Fill an Example
            </p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Tap any card to load a realistic student attempt and test live tracing.
            </p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              {DEMO_CASES.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => updateCheckDraft({
                    subject: demo.subject,
                    problem: demo.problem,
                    studentWork: demo.studentWork,
                    mapError: "",
                  })}
                  className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-left transition hover:border-[#2B3CF0]"
                >
                  <span className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">{demo.badge}</span>
                  <p className="mt-0.5 font-display text-sm font-extrabold">{demo.precomputed.misconceptionTitle}</p>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
