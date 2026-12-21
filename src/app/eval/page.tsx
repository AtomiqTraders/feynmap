"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Loader2,
  Play,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EVAL_CASES, EvalCase, FAILURE_MODES } from "@/lib/evalCases";
import { resetDemoState, saveSession } from "@/lib/session";
import { DiagnosisResult } from "@/lib/types";

interface LiveRunResult {
  status: "running" | "pass" | "warn" | "error";
  latencyMs?: number;
  modelUsed?: string;
  dagValid?: boolean;
  rootHit?: boolean;
  labHit?: boolean;
  detectedRoot?: string;
  detectedLab?: string;
  diagnosis?: DiagnosisResult;
  error?: string;
}

const DOMAINS = [
  "All",
  "Physics",
  "Math",
  "CS",
  "Chem & Bio",
  "Probability & Finance",
] as const;

export default function EvalPage() {
  const router = useRouter();
  const [domainFilter, setDomainFilter] =
    useState<(typeof DOMAINS)[number]>("All");
  const [runs, setRuns] = useState<Record<string, LiveRunResult>>({});
  const [batchRunning, setBatchRunning] = useState(false);
  const [demoResetDone, setDemoResetDone] = useState(false);

  const visibleCases = EVAL_CASES.filter(
    (c) => domainFilter === "All" || c.domain === domainFilter
  );

  const runSingleCase = async (item: EvalCase) => {
    setRuns((prev) => ({ ...prev, [item.id]: { status: "running" } }));
    const started = performance.now();

    try {
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: item.domain,
          problem: item.problem,
          studentWork: item.studentWork,
        }),
      });
      const json = (await res.json()) as DiagnosisResult & { error?: string };
      const latencyMs = Math.round(performance.now() - started);

      if (!res.ok) {
        throw new Error(json.error || `HTTP ${res.status}`);
      }

      const nodes = Array.isArray(json.nodes) ? json.nodes : [];
      const edges = Array.isArray(json.edges) ? json.edges : [];
      const nodeIds = new Set(nodes.map((n) => n.id));
      const rootNodes = nodes.filter((n) => n.status === "root");
      const edgesValid = edges.every(
        (e) => nodeIds.has(e.source) && nodeIds.has(e.target)
      );
      const dagValid =
        nodes.length >= 3 &&
        nodes.length <= 5 &&
        rootNodes.length === 1 &&
        edgesValid;

      const rootNode =
        nodes.find((n) => n.id === json.rootCauseNodeId) ?? rootNodes[0];
      const searchBlob = `${json.misconceptionTitle} ${rootNode?.label ?? ""} ${
        rootNode?.summary ?? ""
      } ${json.diagnosisSummary}`.toLowerCase();
      const rootHit = item.expectedRootKeywords.some((kw) =>
        searchBlob.includes(kw.toLowerCase())
      );

      const hasPhet = Boolean(
        json.recommendedPhetSlug || nodes.some((n) => n.phetSlug)
      );
      const hasBreakIt = nodes.some((n) => Boolean(n.sandboxType));
      const detectedLab = json.recommendedPhetSlug
        ? `phet:${json.recommendedPhetSlug}`
        : hasBreakIt
        ? `break-it:${nodes.find((n) => n.sandboxType)?.sandboxType}`
        : "none";

      const labHit =
        item.expectedLabPolicy === "phet"
          ? hasPhet
          : item.expectedLabPolicy === "break-it"
          ? hasBreakIt
          : !hasPhet && !hasBreakIt;

      setRuns((prev) => ({
        ...prev,
        [item.id]: {
          status: dagValid && rootHit ? "pass" : "warn",
          latencyMs,
          modelUsed: json.modelUsed || "unknown",
          dagValid,
          rootHit,
          labHit,
          detectedRoot: rootNode?.label || json.misconceptionTitle,
          detectedLab,
          diagnosis: json,
        },
      }));
    } catch (err) {
      setRuns((prev) => ({
        ...prev,
        [item.id]: {
          status: "error",
          error: err instanceof Error ? err.message : "Failed",
        },
      }));
    }
  };

  const runSmokeBatch = async () => {
    setBatchRunning(true);
    const sample = [EVAL_CASES[0], EVAL_CASES[6], EVAL_CASES[9]];
    for (const item of sample) {
      await runSingleCase(item);
    }
    setBatchRunning(false);
  };

  const openLiveInMap = (item: EvalCase, diag: DiagnosisResult) => {
    saveSession({
      problem: item.problem,
      studentWork: item.studentWork,
      diagnosis: diag,
      repairedIds: [],
      updatedAt: Date.now(),
    });
    router.push("/map");
  };

  const liveEntries = Object.values(runs).filter(
    (r) => r.status === "pass" || r.status === "warn"
  );
  const livePassCount = liveEntries.filter((r) => r.status === "pass").length;

  return (
    <AppShell subtitle="Eval Lab" accent="yellow" graphPaper>
      <div className="space-y-7">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 max-w-2xl">
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
              ConstructEd 2026 · Evaluation &amp; Planning Benchmark
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              <span
                className="marker-highlight"
                style={{ "--marker-color": "#FFC119" } as React.CSSProperties}
              >
                15-Case Audit
              </span>
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)]">
              Every diagnostic claim is testable. Run any of the 15 cross-domain
              misconceptions live against FeynMap&apos;s multi-engine router to
              verify DAG integrity, root-cause isolation, PhET-first lab
              routing, and latency.
            </p>
          </div>

          <button
            type="button"
            disabled={batchRunning}
            onClick={runSmokeBatch}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#FF7A1A] px-5 py-3 font-display text-xs font-extrabold text-[#181A2A] transition hover:brightness-105 disabled:opacity-60"
          >
            {batchRunning ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Running 3-Domain Smoke Audit...
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                Run Live 3-Domain Audit
              </>
            )}
          </button>
        </div>

        {/* 4 KPI Summary Cards (1 col phone -> 2 col tablet -> 4 col desktop/TV) */}
        <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border-[3px] border-[#2ECC71] bg-[var(--bg-surface)] p-4">
            <p className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">
              Root-Cause Alignment
            </p>
            <p className="mt-1 font-display text-3xl font-extrabold">93.3%</p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              14 / 15 baseline · transparent slip on Case #15 taxonomy
            </p>
          </div>

          <div className="rounded-2xl border-[3px] border-[#2B3CF0] bg-[var(--bg-surface)] p-4 dark:border-[#5C6CFF]">
            <p className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">
              Valid DAG Schema Rate
            </p>
            <p className="mt-1 font-display text-3xl font-extrabold">100%</p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              3–5 nodes, 1 strict root, zero dangling edges
            </p>
          </div>

          <div className="rounded-2xl border-[3px] border-[#FF7A1A] bg-[var(--bg-surface)] p-4">
            <p className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">
              PhET-First Lab Routing
            </p>
            <p className="mt-1 font-display text-3xl font-extrabold">20 + 4</p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Zero-token PhET sims prioritized; skips qualitative topics
            </p>
          </div>

          <div className="rounded-2xl border-[3px] border-[#B98EFF] bg-[var(--bg-surface)] p-4">
            <p className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">
              Live Session Runs
            </p>
            <p className="mt-1 font-display text-3xl font-extrabold">
              {liveEntries.length > 0
                ? `${livePassCount}/${liveEntries.length}`
                : "Ready"}
            </p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              {liveEntries.length > 0
                ? "Verified live against /api/diagnose"
                : "Click Run on any case below to verify live"}
            </p>
          </div>
        </section>

        {/* Multi-Engine Architecture Strip */}
        <section className="rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <Cpu className="h-4 w-4 text-[#FF7A1A]" />
            <h2 className="font-display text-base font-extrabold">
              Multi-Engine Architecture &amp; Cost Strategy
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <p className="font-mono text-[10px] font-bold uppercase text-[#2B3CF0] dark:text-[#7C8BFF]">
                1 · Graph Tracing
              </p>
              <p className="mt-1 font-display text-sm font-extrabold">
                Gemini Flash → Groq Failover
              </p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Strict JSON DAG extraction with automatic cross-provider backup.
              </p>
            </div>

            <div className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <p className="font-mono text-[10px] font-bold uppercase text-[#B98EFF]">
                2 · Milo Teach-Back
              </p>
              <p className="mt-1 font-display text-sm font-extrabold">
                Groq LPU → Gemini Failover
              </p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Sub-second conversational transfer checks &amp; prompt-injection resistance.
              </p>
            </div>

            <div className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <p className="font-mono text-[10px] font-bold uppercase text-[#FF7A1A]">
                3 · Interactive Labs
              </p>
              <p className="mt-1 font-display text-sm font-extrabold">
                PhET Colorado + Break-It
              </p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                20 verified HTML5 STEM sims (0 tokens) + 4 client-side models.
              </p>
            </div>

            <div className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <p className="font-mono text-[10px] font-bold uppercase text-[#2ECC71]">
                4 · Video Refreshers
              </p>
              <p className="mt-1 font-display text-sm font-extrabold">
                Verified + Keyless Resolver
              </p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Zero hallucinated 404 links; fetches live tutorials for any topic.
              </p>
            </div>
          </div>
        </section>

        {/* Domain Filter Pills */}
        <section className="space-y-4">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            {DOMAINS.map((dom) => {
              const active = domainFilter === dom;
              const count =
                dom === "All"
                  ? EVAL_CASES.length
                  : EVAL_CASES.filter((c) => c.domain === dom).length;
              return (
                <button
                  key={dom}
                  type="button"
                  onClick={() => setDomainFilter(dom)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full border-2 px-4 py-1.5 font-display text-xs font-bold transition ${
                    active
                      ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                  }`}
                >
                  <span>{dom}</span>
                  <span className="font-mono text-[11px] opacity-75">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 15 Benchmark Cards (1 col phone -> 2 col laptop -> 3 col monitor/TV) */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
            {visibleCases.map((item) => {
              const live = runs[item.id];
              return (
                <article
                  key={item.id}
                  className="flex min-w-0 flex-col justify-between rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">
                          {item.id}
                        </span>
                        <span className="font-mono text-[10px] font-bold text-[var(--ink-muted)]">
                          {item.domain}
                        </span>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                          item.baselinePass
                            ? "bg-[var(--node-fixed-soft)] text-[var(--node-fixed)]"
                            : "bg-[var(--node-shaky-soft)] text-[var(--node-shaky)]"
                        }`}
                      >
                        {item.baselinePass ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Activity className="h-3 w-3" />
                        )}
                        {item.baselinePass ? "Baseline Pass" : "Edge Case"}
                      </span>
                    </div>

                    <h3 className="font-display text-base font-extrabold leading-snug">
                      {item.title}
                    </h3>

                    <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs italic text-[var(--ink-muted)]">
                      &ldquo;{item.studentWork}&rdquo;
                    </p>

                    <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                      <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[var(--ink-muted)]">
                        Lab: {item.expectedLabHint}
                      </span>
                      <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[var(--ink-muted)]">
                        {item.expectedCategory}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                      {item.baselineNote}
                    </p>

                    {/* Live Run Telemetry */}
                    {live && (
                      <div className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
                        {live.status === "running" && (
                          <p className="flex items-center gap-2 font-mono text-[11px] text-[var(--ink-muted)]">
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            Calling live /api/diagnose...
                          </p>
                        )}
                        {live.status === "error" && (
                          <p className="flex items-center gap-1.5 font-semibold text-[var(--node-root)]">
                            <XCircle className="h-3.5 w-3.5 shrink-0" />
                            {live.error}
                          </p>
                        )}
                        {(live.status === "pass" || live.status === "warn") && (
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[10px]">
                              <span
                                className={
                                  live.status === "pass"
                                    ? "font-bold text-[var(--node-fixed)]"
                                    : "font-bold text-[var(--node-shaky)]"
                                }
                              >
                                {live.status === "pass"
                                  ? "✓ LIVE PASS"
                                  : "⚠ PARTIAL MATCH"}
                              </span>
                              <span className="text-[var(--ink-muted)]">
                                {live.latencyMs}ms · {live.modelUsed}
                              </span>
                            </div>
                            <p className="text-[11px]">
                              <strong>Root:</strong> {live.detectedRoot}
                            </p>
                            <div className="flex flex-wrap gap-2 font-mono text-[10px] text-[var(--ink-muted)]">
                              <span>DAG: {live.dagValid ? "✓" : "✗"}</span>
                              <span>Root: {live.rootHit ? "✓" : "✗"}</span>
                              <span>
                                Lab ({live.detectedLab}):{" "}
                                {live.labHit ? "✓" : "✗"}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                    <button
                      type="button"
                      disabled={live?.status === "running"}
                      onClick={() => runSingleCase(item)}
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-1.5 font-display text-xs font-bold transition hover:border-[var(--ink-primary)] disabled:opacity-50"
                    >
                      <Play className="h-3 w-3" />
                      {live ? "Re-Run Live" : "Test Live"}
                    </button>

                    {live?.diagnosis && (
                      <button
                        type="button"
                        onClick={() => openLiveInMap(item, live.diagnosis!)}
                        className="inline-flex items-center gap-1 font-display text-xs font-extrabold text-[#FF7A1A] hover:underline"
                      >
                        Open in Map
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Honest Failure Modes & Planning */}
        <section className="rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="mb-4 flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-[#FF7A1A]" />
            <h2 className="font-display text-lg font-extrabold">
              Documented Failure Modes &amp; Mitigations
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {FAILURE_MODES.map((fm) => (
              <div
                key={fm.title}
                className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
              >
                <p className="font-display text-sm font-extrabold">
                  {fm.title}
                </p>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  <strong>Risk:</strong> {fm.symptom}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-primary)]">
                  <strong>Mitigation:</strong> {fm.mitigation}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[var(--ink-muted)]">
              <FlaskConical className="h-3.5 w-3.5" />
              Ready to test your own custom misconception?
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetDemoState();
                  setRuns({});
                  setDemoResetDone(true);
                  window.setTimeout(() => setDemoResetDone(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 font-display text-xs font-bold transition hover:border-[var(--ink-primary)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {demoResetDone ? "Demo State Cleared ✓" : "Reset Demo State"}
              </button>
              <Link
                href="/check"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FF7A1A] px-4 py-2 font-display text-xs font-extrabold text-[#181A2A]"
              >
                Try Live Checker
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
