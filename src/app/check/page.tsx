"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { DEMO_CASES } from "@/lib/demos";
import { saveSession } from "@/lib/session";
import { DiagnosisResult } from "@/lib/types";

export default function CheckPage() {
  const router = useRouter();
  const [subject, setSubject] = useState("Calculus");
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
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors">
      <Navbar />

      <main className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
        <div className="mb-8">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
            Step 1 of 3 · No Grades, Just Clarity
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight">
            What are you trying to wrap your head around?
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
            Paste a question and your rough thinking—even half-finished thoughts
            work great. We will trace it back to one clear starting point.
          </p>
        </div>

        <div className="mb-6">
          <p className="mb-2 font-mono text-[11px] uppercase text-[var(--ink-muted)]">
            Or fill with an example:
          </p>
          <div className="flex flex-wrap gap-2">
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
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-muted)] transition hover:border-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              >
                {demo.badge}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleAnalyze}
          className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
        >
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Subject</label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Physics, Calculus, Python, Biology"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none transition focus:border-[var(--ink-primary)]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Question or Topic{" "}
              <span className="font-normal text-[var(--ink-muted)]">(optional)</span>
            </label>
            <textarea
              rows={2}
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder="Paste the problem prompt or concept name..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-sm outline-none transition focus:border-[var(--ink-primary)]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Your Attempt or Rough Explanation
            </label>
            <textarea
              rows={5}
              value={studentWork}
              onChange={(e) => setStudentWork(e.target.value)}
              placeholder="Walk through how you solved it, or explain how you think it works..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed outline-none transition focus:border-[var(--ink-primary)]"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-[var(--node-root)]/30 bg-[var(--node-root-soft)] p-3 text-xs text-[var(--node-root)]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--cta-pop)] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--cta-pop-hover)] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Mapping prerequisites gently...
              </>
            ) : (
              <>
                Trace My Mental Model
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </main>
    </div>
  );
}
