"use client";

import { useState } from "react";
import { ArrowRight, FlaskConical, Loader2, Sparkles } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { ThemeToggle } from "@/components/ThemeToggle";
import { DEMO_CASES } from "@/lib/demos";
import { DiagnosisResult } from "@/lib/types";

export default function Home() {
  const [subject, setSubject] = useState("Calculus");
  const [problem, setProblem] = useState(DEMO_CASES[0].problem);
  const [studentWork, setStudentWork] = useState(DEMO_CASES[0].studentWork);
  const [diagnosis, setDiagnosis] = useState(DEMO_CASES[0].precomputed);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const runLiveDiagnosis = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, problem, studentWork }),
      });
      const json = (await res.json()) as DiagnosisResult & { error?: string };
      if (!res.ok) throw new Error(json.error || "Diagnosis request failed");
      setDiagnosis(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors">
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <BrandMark size={28} />
            <span className="font-display text-lg font-bold tracking-tight">
              FeynMap
            </span>
            <span className="hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-muted)] sm:inline-block">
              Diagnostic Lab · v0.1
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 font-mono text-xs text-[var(--ink-muted)] md:inline-flex">
              <FlaskConical className="h-3.5 w-3.5 text-[var(--accent)]" />
              Milo Teach-Back Ready
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="bg-lab-grid mx-auto max-w-6xl px-4 py-8">
        <section className="mb-8 max-w-3xl">
          <p className="mb-2 font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent)]">
            Prerequisite Misconception Debugger + Feynman Teach-Back
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Stop grading answers. Debug the mental model.
          </h1>
          <p className="mt-2 text-sm text-[var(--ink-muted)] sm:text-base">
            Paste a wrong solution or shaky explanation. FeynMap traces it back
            to the exact root prerequisite gap—then lets you repair it by
            teaching <strong className="text-[var(--ink-primary)]">Milo</strong>.
          </p>
        </section>

        <div className="mb-5 flex flex-wrap gap-2">
          {DEMO_CASES.map((demo) => (
            <button
              key={demo.id}
              type="button"
              onClick={() => {
                setSubject(demo.subject);
                setProblem(demo.problem);
                setStudentWork(demo.studentWork);
                setDiagnosis(demo.precomputed);
                setError("");
              }}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium transition hover:border-[var(--accent)]"
            >
              {demo.badge}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold">
                Student Work Input
              </h2>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-36 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-xs outline-none focus:border-[var(--accent)]"
                placeholder="Subject"
              />
            </div>

            <label className="mb-1 block font-mono text-[11px] uppercase text-[var(--ink-muted)]">
              Problem / Question
            </label>
            <textarea
              rows={2}
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              className="mb-3 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm outline-none focus:border-[var(--accent)]"
            />

            <label className="mb-1 block font-mono text-[11px] uppercase text-[var(--ink-muted)]">
              Student Attempt or Explanation
            </label>
            <textarea
              rows={4}
              value={studentWork}
              onChange={(e) => setStudentWork(e.target.value)}
              className="mb-4 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-xs outline-none focus:border-[var(--accent)]"
            />

            <button
              type="button"
              disabled={loading}
              onClick={runLiveDiagnosis}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Tracing Root Prerequisite...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Run Live Gemini Trace
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            {error && (
              <p className="mt-3 rounded-lg border border-red-500/30 bg-[var(--status-root-soft)] p-2.5 font-mono text-xs text-[var(--status-root)]">
                {error}
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-7">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[var(--status-root-soft)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--status-root)]">
                  {diagnosis.misconceptionCategory}
                </span>
                <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                  Engine: {diagnosis.modelUsed ?? "gemini"}
                </span>
              </div>

              <div>
                <h2 className="font-display text-xl font-bold">
                  {diagnosis.misconceptionTitle}
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-muted)]">
                  {diagnosis.diagnosisSummary}
                </p>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-3 text-xs">
                <span className="font-mono font-semibold text-[var(--accent)]">
                  COGNITIVE LOAD FOCUS:{" "}
                </span>
                {diagnosis.cognitiveLoadNote}
              </div>

              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                  Prerequisite Chain ({diagnosis.nodes.length} nodes)
                </p>
                {diagnosis.nodes.map((node) => {
                  const badgeStyle =
                    node.status === "root"
                      ? "bg-[var(--status-root-soft)] text-[var(--status-root)] border-[var(--status-root)]/40"
                      : node.status === "shaky"
                      ? "bg-[var(--status-shaky-soft)] text-[var(--status-shaky)] border-[var(--status-shaky)]/40"
                      : "bg-[var(--status-fixed-soft)] text-[var(--status-fixed)] border-[var(--status-fixed)]/40";
                  return (
                    <div
                      key={node.id}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-semibold">
                          L{node.level} · {node.label}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${badgeStyle}`}
                        >
                          {node.status === "root" ? "Root Gap" : node.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--ink-muted)]">
                        {node.summary}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
