"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, RotateCcw, Sliders } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { VideoResources } from "@/components/VideoResources";
import { PrerequisiteCanvas } from "@/components/PrerequisiteCanvas";
import { getDefaultSession, getEffectiveStatus, loadSession, StudySession } from "@/lib/session";

export default function MapPage() {
  const [session, setSession] = useState<StudySession>(getDefaultSession);
  const [selectedId, setSelectedId] = useState<string>(
    getDefaultSession().diagnosis.rootCauseNodeId
  );

  useEffect(() => {
    const loaded = loadSession();
    setSession(loaded);
    const rootNode =
      loaded.diagnosis.nodes.find((n) => n.id === loaded.diagnosis.rootCauseNodeId) ??
      loaded.diagnosis.nodes[0];
    if (rootNode) setSelectedId(rootNode.id);
  }, []);

  const { diagnosis, repairedIds } = session;
  const selectedNode =
    diagnosis.nodes.find((n) => n.id === selectedId) ?? diagnosis.nodes[0];
  const selectedStatus = getEffectiveStatus(selectedNode, repairedIds);

  const clickingNodes = diagnosis.nodes.filter((n) => {
    const st = getEffectiveStatus(n, repairedIds);
    return st === "mastered" || st === "fixed";
  });

  const rootRepaired = repairedIds.includes(diagnosis.rootCauseNodeId);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
              Step 2 of 4 · {diagnosis.subject} · {diagnosis.misconceptionCategory}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {diagnosis.misconceptionTitle}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
              {diagnosis.diagnosisSummary}
            </p>
          </div>

          <Link
            href="/check"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Problem
          </Link>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--node-fixed)]" />
            <span>
              <strong className="font-semibold">Already clicking:</strong>{" "}
              {clickingNodes.length > 0
                ? clickingNodes.map((n) => n.label).join(", ")
                : "Tap any node below to start gently."}
            </span>
          </div>
          <span className="font-mono text-[11px] text-[var(--ink-muted)]">
            {clickingNodes.length}/{diagnosis.nodes.length} solid
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <PrerequisiteCanvas
              diagnosis={diagnosis}
              repairedIds={repairedIds}
              selectedNodeId={selectedNode.id}
              onSelectNode={setSelectedId}
            />
            <p className="mt-2.5 text-center font-mono text-[11px] text-[var(--ink-muted)]">
              Tap any stepping stone on the map to inspect it or teach it to Milo.
            </p>
          </div>

          <aside className="flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                  Selected Stepping Stone
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                    selectedStatus === "root"
                      ? "bg-[var(--node-root-soft)] text-[var(--node-root)]"
                      : selectedStatus === "shaky"
                      ? "bg-[var(--node-shaky-soft)] text-[var(--node-shaky)]"
                      : "bg-[var(--node-fixed-soft)] text-[var(--node-fixed)]"
                  }`}
                >
                  {selectedStatus === "root"
                    ? "Root Stepping Stone"
                    : selectedStatus === "fixed"
                    ? "Repaired"
                    : selectedStatus === "mastered"
                    ? "Clicking"
                    : "Needs Clarity"}
                </span>
              </div>

              <div>
                <h2 className="font-display text-xl font-bold">
                  {selectedNode.label}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {selectedNode.summary}
                </p>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                  Where Milo is stuck right now
                </p>
                <p className="mt-1 text-sm italic text-[var(--ink-primary)]">
                  &ldquo;{selectedNode.miloBelief}&rdquo;
                </p>
              </div>

              <div className="rounded-xl bg-[var(--bg-subtle)]/70 p-3.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                <span className="font-semibold text-[var(--ink-primary)]">
                  Focus tip:{" "}
                </span>
                {diagnosis.cognitiveLoadNote}
              </div>

              <VideoResources node={selectedNode} subject={diagnosis.subject} />
            </div>

            <div className="mt-6 space-y-2.5">
              {rootRepaired && (
                <p className="rounded-xl bg-[var(--node-fixed-soft)] px-3 py-2 text-center text-xs font-medium text-[var(--node-fixed)]">
                  Root idea repaired! You can now test any remaining node.
                </p>
              )}

              {selectedNode.sandboxType && (
                <Link
                  href={`/labs?lab=${encodeURIComponent(selectedNode.sandboxType)}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-xs font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)]"
                >
                  <Sliders className="h-3.5 w-3.5" />
                  Open Interactive Visual Lab First
                </Link>
              )}

              <Link
                href={`/teach?node=${encodeURIComponent(selectedNode.id)}`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--cta-pop)] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--cta-pop-hover)]"
              >
                {selectedStatus === "fixed"
                  ? "Review With Milo Again"
                  : "Teach Milo This Concept"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
