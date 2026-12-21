"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PhotoExtractor } from "@/components/PhotoExtractor";
import { DEMO_CASES } from "@/lib/demos";
import { saveSession } from "@/lib/session";
import { DiagnosisResult } from "@/lib/types";

const LEVEL_PRESETS = [
  "Class 1–5",
  "Class 6–8",
  "Class 9–10",
  "Class 11–12",
  "College / Uni",
  "Self-Learner",
];

const LEVEL_STORAGE_KEY = "feynmap-grade-level-v1";

export default function CheckPage() {
  const router = useRouter();
  const [subject, setSubject] = useState("Physics");
  const [gradeLevel, setGradeLevel] = useState("");
  const [problem, setProblem] = useState("");
  const [studentWork, setStudentWork] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LEVEL_STORAGE_KEY);
      if (saved) setGradeLevel(saved);
    } catch {
      // ignore storage errors
    }
  }, []);

  const updateGradeLevel = (val: string) => {
    setGradeLevel(val);
    try {
      window.localStorage.setItem(LEVEL_STORAGE_KEY, val);
    } catch {
      // ignore storage errors
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentWork.trim()) {
      setError("Write a quick rough attempt or explanation first.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const cleanLevel = gradeLevel.trim();
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          gradeLevel: cleanLevel,
          problem,
          studentWork,
        }),
      });
      const json = (await res.json()) as DiagnosisResult & { error?: string };
      if (!res.ok) throw new Error(json.error || "Could not build map.");

      saveSession({
        gradeLevel: cleanLevel || json.gradeLevel,
        problem: problem.trim() || json.targetConcept,
        studentWork: studentWork.trim(),
        diagnosis: json,
        repairedIds: [],
        updatedAt: Date.now(),
      });
      router.push("/map");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell subtitle="Check" accent="blue" graphPaper>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: Focused Input Form */}
        <div className="min-w-0 space-y-5 lg:col-span-7">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
              No grades · Calibrated to your level
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              <span
                className="marker-highlight"
                style={{ "--marker-color": "#2B3CF0" } as React.CSSProperties}
              >
                Check
              </span>{" "}
              an Idea
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)]">
              Tell us your class or level and paste how you thought through any
              question. FeynMap maps it strictly at your standard—never
              overcomplicating basics.
            </p>
          </div>

          <PhotoExtractor
            gradeLevel={gradeLevel}
            onExtracted={(d) => {
              if (d.subject) setSubject(d.subject);
              if (d.problem) setProblem(d.problem);
              const work = d.visualNotes && d.studentWork
                ? `${d.studentWork}\n\n[Diagram note: ${d.visualNotes}]`
                : d.studentWork || d.visualNotes;
              if (work) setStudentWork(work);
              setError("");
            }}
          />

          <form
            onSubmit={handleAnalyze}
            className="space-y-4 rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label className="mb-1.5 block font-display text-xs font-extrabold uppercase tracking-wide">
                  Subject
                </label>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Math, Physics, Python, Forex"
                  className="w-full rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#2B3CF0]"
                />
              </div>

              <div className="min-w-0">
                <label className="mb-1.5 block font-display text-xs font-extrabold uppercase tracking-wide">
                  Class / Standard / Level
                </label>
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
                Question or Topic{" "}
                <span className="font-sans font-normal normal-case text-[var(--ink-muted)]">
                  (optional)
                </span>
              </label>
              <textarea
                rows={2}
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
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
                value={studentWork}
                onChange={(e) => setStudentWork(e.target.value)}
                placeholder="Walk through how you solved it, or explain how you think it works..."
                className="w-full rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed outline-none focus:border-[#2B3CF0]"
              />
            </div>

            {error && (
              <p className="rounded-xl border-2 border-[var(--node-root)]/40 bg-[var(--node-root-soft)] p-3 text-xs font-semibold text-[var(--node-root)]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF7A1A] px-6 py-3.5 font-display text-sm font-extrabold text-[#181A2A] transition hover:brightness-105 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Tracing prerequisites...
                </>
              ) : (
                <>
                  Build My Prerequisite Map
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right: Quick-Fill Starters & What Happens Next */}
        <aside className="min-w-0 space-y-4 lg:col-span-5 lg:pt-2">
          <div className="rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
              <Sparkles className="h-3.5 w-3.5 text-[#2B3CF0]" />
              Quick-Fill an Example
            </p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Tap any card to load a realistic student attempt and test live
              tracing.
            </p>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              {DEMO_CASES.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => {
                    setSubject(demo.subject);
                    setProblem(demo.problem);
                    setStudentWork(demo.studentWork);
                    setError("");
                  }}
                  className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-left transition hover:border-[#2B3CF0]"
                >
                  <span className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">
                    {demo.badge}
                  </span>
                  <p className="mt-0.5 font-display text-sm font-extrabold">
                    {demo.precomputed.misconceptionTitle}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs leading-relaxed text-[var(--ink-muted)]">
            <strong className="block font-display text-sm font-extrabold text-[var(--ink-primary)]">
              What happens after you submit?
            </strong>
            <ul className="mt-2 space-y-1.5">
              <li>1. FeynMap calibrates depth to your exact class or level.</li>
              <li>2. It builds a Prerequisite Map pointing to one root gap.</li>
              <li>3. It attaches YouTube refreshers + a matching PhET lab if relevant.</li>
              <li>4. You lock it in by teaching Milo at your own level.</li>
            </ul>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
