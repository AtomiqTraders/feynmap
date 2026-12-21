"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookMarked, CheckCircle2, RotateCcw, Sliders } from "lucide-react";
import { JournalDrawer } from "@/components/JournalDrawer";
import { AppShell } from "@/components/AppShell";
import { PrerequisiteCanvas } from "@/components/PrerequisiteCanvas";
import { VideoResources } from "@/components/VideoResources";
import {
  getDefaultSession,
  getEffectiveStatus,
  loadSession,
  StudySession,
} from "@/lib/session";

export default function MapPage() {
  const [session, setSession] = useState<StudySession>(getDefaultSession);
  const [selectedId, setSelectedId] = useState<string>(
    getDefaultSession().diagnosis.rootCauseNodeId
  );
  const [journalOpen, setJournalOpen] = useState(false);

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
  const matchedPhet = selectedNode.phetSlug || diagnosis.recommendedPhetSlug || null;
  const labHref = matchedPhet
    ? `/labs?phet=${encodeURIComponent(matchedPhet)}`
    : selectedNode.sandboxType
    ? `/labs?lab=${encodeURIComponent(selectedNode.sandboxType)}`
    : null;

  return (
    <AppShell subtitle="Map" accent="green">
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 max-w-2xl">
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
              {diagnosis.subject}{(session.gradeLevel || diagnosis.gradeLevel) ? ` · ${session.gradeLevel || diagnosis.gradeLevel}` : ""} · {diagnosis.misconceptionCategory}
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              <span
                className="marker-highlight"
                style={{ "--marker-color": "#2ECC71" } as React.CSSProperties}
              >
                {diagnosis.misconceptionTitle}
              </span>
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)]">
              {diagnosis.diagnosisSummary}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setJournalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2ECC71] bg-[var(--bg-surface)] px-3.5 py-2 font-display text-xs font-bold transition hover:bg-[var(--node-fixed-soft)]"
            >
              <BookMarked className="h-3.5 w-3.5 text-[#2ECC71]" />
              Journal
            </button>
            <Link
              href="/check"
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 font-display text-xs font-bold transition hover:border-[var(--ink-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              New Check
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#2ECC71]/60 bg-[var(--node-fixed-soft)] px-4 py-2.5 text-xs">
          <div className="flex min-w-0 items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--node-fixed)]" />
            <span className="truncate">
              <strong className="font-bold">Already clicking:</strong>{" "}
              {clickingNodes.length > 0
                ? clickingNodes.map((n) => n.label).join(", ")
                : "Tap any stepping stone below."}
            </span>
          </div>
          <span className="font-mono text-[11px] font-bold">
            {clickingNodes.length}/{diagnosis.nodes.length} solid
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <PrerequisiteCanvas
              diagnosis={diagnosis}
              repairedIds={repairedIds}
              selectedNodeId={selectedNode.id}
              onSelectNode={setSelectedId}
            />
            <p className="mt-2 text-center font-mono text-[11px] text-[var(--ink-muted)]">
              Tap any node on the map to inspect videos, labs, or teach Milo.
            </p>
          </div>

          <aside className="flex min-w-0 flex-col justify-between rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">
                  Selected Stepping Stone
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    selectedStatus === "root"
                      ? "bg-[var(--node-root-soft)] text-[var(--node-root)]"
                      : selectedStatus === "shaky"
                      ? "bg-[var(--node-shaky-soft)] text-[var(--node-shaky)]"
                      : "bg-[var(--node-fixed-soft)] text-[var(--node-fixed)]"
                  }`}
                >
                  {selectedStatus === "root"
                    ? "Start Here"
                    : selectedStatus === "fixed"
                    ? "Repaired"
                    : selectedStatus === "mastered"
                    ? "Clicking"
                    : "Needs Clarity"}
                </span>
              </div>

              <div>
                <h2 className="font-display text-xl font-extrabold">
                  {selectedNode.label}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)] sm:text-sm">
                  {selectedNode.summary}
                </p>
              </div>

              <div className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <p className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">
                  Where Milo is stuck
                </p>
                <p className="mt-1 text-sm italic">
                  &ldquo;{selectedNode.miloBelief}&rdquo;
                </p>
              </div>

              <div className="rounded-xl bg-[var(--bg-subtle)] p-3 text-xs leading-relaxed text-[var(--ink-muted)]">
                <strong className="text-[var(--ink-primary)]">Focus tip: </strong>
                {diagnosis.cognitiveLoadNote}
              </div>

              <VideoResources node={selectedNode} subject={diagnosis.subject} />
            </div>

            <div className="mt-5 space-y-2.5">
              {rootRepaired && (
                <p className="rounded-xl bg-[var(--node-fixed-soft)] px-3 py-2 text-center text-xs font-bold text-[var(--node-fixed)]">
                  Root idea repaired!
                </p>
              )}

              {labHref && (
                <Link
                  href={labHref}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 font-display text-xs font-bold transition hover:border-[#FF7A1A]"
                >
                  <Sliders className="h-3.5 w-3.5" />
                  {matchedPhet
                    ? "Open PhET Simulation First"
                    : "Open Break-It Lab First"}
                </Link>
              )}

              <Link
                href={`/teach?node=${encodeURIComponent(selectedNode.id)}`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF7A1A] px-5 py-3.5 font-display text-sm font-extrabold text-[#181A2A] transition hover:brightness-105"
              >
                {selectedStatus === "fixed"
                  ? "Review With Milo Again"
                  : "Teach Milo This Concept"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
      <JournalDrawer
        open={journalOpen}
        onClose={() => setJournalOpen(false)}
        activeSessionId={session.id}
        onSelectSession={(next) => {
          setSession(next);
          const root = next.diagnosis.nodes.find((n) => n.id === next.diagnosis.rootCauseNodeId) ?? next.diagnosis.nodes[0];
          if (root) setSelectedId(root.id);
        }}
      />
    </AppShell>
  );
}
