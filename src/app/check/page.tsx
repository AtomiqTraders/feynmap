"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DEMO_CASES } from "@/lib/demos";
import { saveSession } from "@/lib/session";
import { DiagnosisResult } from "@/lib/types";

export default function CheckPage() {
  const router = useRouter();
  const [subject, setSubject] = useState("Physics");
  const [problem, setProblem] = useState("");
  const [studentWork, setStudentWork] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentWork.trim()) {
      setError("Write a quick rough attempt or explanation first.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, problem, studentWork }),
      });
      const json = (await res.json()) as DiagnosisResult & { error?: string };
      if (!res.ok) throw new Error(json.error || "Could not build map.");

      saveSession({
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
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
            No grades · Just clarity
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight">
            <span
              className="marker-highlight"
              style={{ "--marker-color": "#2B3CF0" } as React.CSSProperties}
            >
              Check
            </span>{" "}
            an Idea
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
            Paste any question and how you thought through it—math, science,
            code, or finance. We will trace it back to one clear stepping stone.
          </p>
        </div>

        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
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
              className="shrink-0 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-display text-xs font-bold transition hover:border-[#2B3CF0]"
            >
              {demo.badge}
            </button>
          ))}
        </div>

        <form
          onSubmit={handleAnalyze}
          className="space-y-4 rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
        >
          <div>
            <label className="mb-1.5 block font-display text-xs font-extrabold uppercase tracking-wide">
              Subject
            </label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Physics, Calculus, Python, Chemistry, Forex"
              className="w-full rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#2B3CF0]"
            />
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
              rows={4}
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
    </AppShell>
  );
}
