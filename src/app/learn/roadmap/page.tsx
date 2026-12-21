"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, Compass, ExternalLink,
  Map as MapIcon, PlayCircle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { VideoResources } from "@/components/VideoResources";
import {
  activateRoadmapAsStudySession, getActiveLearnRoadmap, LearnRoadmap,
  LearnStage, loadLearnRoadmaps, setActiveLearnRoadmapId,
  syncRoadmapProgressFromSession,
} from "@/lib/learn";

const STAGE_UI: Record<LearnStage, { badge: string; ring: string; dot: string }> = {
  Basic: { badge: "bg-[#2B3CF0]/15 text-[#2B3CF0] dark:text-[#7D8BFF]", ring: "border-[#2B3CF0]", dot: "bg-[#2B3CF0]" },
  Intermediate: { badge: "bg-[#2ECC71]/20 text-[#1C9650] dark:text-[#2ECC71]", ring: "border-[#2ECC71]", dot: "bg-[#2ECC71]" },
  Advanced: { badge: "bg-[#FF7A1A]/20 text-[#C85600] dark:text-[#FF9547]", ring: "border-[#FF7A1A]", dot: "bg-[#FF7A1A]" },
  Master: { badge: "bg-[#B98EFF]/25 text-[#6932C7] dark:text-[#D1B4FF]", ring: "border-[#B98EFF]", dot: "bg-[#B98EFF]" },
};

function RoadmapInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("id");

  const [active, setActive] = useState<LearnRoadmap | null>(null);
  const [stepId, setStepId] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const all = loadLearnRoadmaps();
    const match = (requestedId ? all.find((r) => r.id === requestedId) : null) ?? getActiveLearnRoadmap();
    if (match) {
      setActiveLearnRoadmapId(match.id);
      const synced = syncRoadmapProgressFromSession(match);
      setActive(synced);
      const firstPending = synced.steps.find((s) => !synced.completedStepIds.includes(s.id));
      setStepId(firstPending?.id ?? synced.steps[0]?.id ?? "");
    }
    setReady(true);
  }, [requestedId]);

  const step = useMemo(
    () => active?.steps.find((s) => s.id === stepId) ?? null,
    [active, stepId]
  );
  const stepIdx = active && step ? active.steps.findIndex((s) => s.id === step.id) : 0;

  if (!ready) {
    return <div className="py-16 text-center font-mono text-xs text-[var(--ink-muted)]">Loading roadmap...</div>;
  }

  if (!active || !active.steps.length) {
    return (
      <div className="mx-auto max-w-md space-y-4 py-16 text-center">
        <h1 className="font-display text-2xl font-extrabold">No roadmap loaded yet</h1>
        <p className="text-sm text-[var(--ink-muted)]">Pick any topic on the Learn tab to generate your step-by-step path.</p>
        <Link href="/learn" className="inline-flex items-center gap-2 rounded-full bg-[#14B8A6] px-6 py-3 font-display text-sm font-extrabold text-[#181A2A]">
          <ArrowLeft className="h-4 w-4" /> Go to Learn Anything
        </Link>
      </div>
    );
  }

  const pct = active.steps.length ? Math.round((active.completedStepIds.length / active.steps.length) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/learn" className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-display text-xs font-bold hover:border-[var(--ink-primary)]">
          <ArrowLeft className="h-3.5 w-3.5" /> New Topic / All Maps
        </Link>
        <button type="button" onClick={() => { activateRoadmapAsStudySession(active, step?.id || active.steps[0].id); router.push("/map"); }} className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2ECC71] bg-[var(--bg-surface)] px-3.5 py-1.5 font-display text-xs font-extrabold">
          <MapIcon className="h-3.5 w-3.5 text-[#2ECC71]" /> Open in Graph →
        </button>
      </div>

      <div>
        <span className="font-mono text-[11px] font-bold uppercase text-[#0EA5A4]">
          {active.mode === "self-learner" ? `Self-Learner · ${active.levelLabel}` : `Class / Standard · ${active.levelLabel}`}
        </span>
        <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-4xl">{active.topic}</h1>
        <p className="mt-1.5 max-w-3xl text-sm text-[var(--ink-muted)]">{active.overview}</p>
      </div>

      <div className="rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-1.5 text-[var(--ink-muted)]"><Compass className="h-4 w-4 shrink-0 text-[#14B8A6]" /> {active.approachStrategy}</span>
          <span className="font-mono font-bold">{active.completedStepIds.length}/{active.steps.length} Milo Verified ({pct}%)</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div className="h-full rounded-full bg-[#14B8A6] transition-all" style={{ width: `${Math.max(4, pct)}%` }} />
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 ">
        <div className="min-w-0 space-y-2.5 max-w-4xl">
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">Approach Map (Tap any step)</p>
          {active.steps.map((s) => {
            const sel = s.id === stepId;
            const done = active.completedStepIds.includes(s.id);
            const ui = STAGE_UI[s.stage];
            return (
              <div key={s.id} className="space-y-2"><button type="button" onClick={() => setStepId((p) => (p === s.id ? "" : s.id))} className={`flex w-full items-start gap-3 rounded-2xl border-[3px] bg-[var(--bg-surface)] p-3.5 text-left transition ${sel ? `${ui.ring} shadow-md` : done ? "border-[#2ECC71]/70" : "border-[var(--border-subtle)]"}`}>
                <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-extrabold text-white ${done ? "bg-[#2ECC71]" : ui.dot}`}>{done ? "✓" : s.order}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-1">
                    <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${ui.badge}`}>{s.stage}</span>
                    <span className="font-mono text-[10px] text-[var(--ink-muted)]">{s.estimatedTime} <ChevronDown className={`inline h-3.5 w-3.5 transition-transform ${sel ? "rotate-180" : ""}`} /></span>
                  </div>
                  <p className="mt-1 font-display text-sm font-extrabold">{s.label}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[var(--ink-muted)]">{s.summary}</p>
                </div>
              </button>{sel && step && (<div className="rounded-2xl border-[3px] border-[#14B8A6] bg-[var(--bg-surface)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase ${STAGE_UI[step.stage].badge}`}>Step {step.order} · {step.stage} · {step.estimatedTime}</span>
              {active.completedStepIds.includes(step.id) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--node-fixed-soft)] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--node-fixed)]"><CheckCircle2 className="h-3.5 w-3.5" /> Milo Verified</span>
              )}
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold">{step.label}</h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">{step.summary}</p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <p className="font-mono text-[10px] font-bold uppercase text-[#0EA5A4]">How to Approach</p>
                <p className="mt-1 text-xs leading-relaxed">{step.howToApproach}</p>
              </div>
              <div className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <p className="font-mono text-[10px] font-bold uppercase text-[#FF7A1A]">Quick Practice</p>
                <p className="mt-1 text-xs leading-relaxed">{step.practiceTask}</p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">Direct Video Links</span>
                <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(step.videoQuery || `${active.topic} ${step.label}`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#FF7A1A] hover:underline">
                  <PlayCircle className="h-3.5 w-3.5" /> Open YouTube <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <VideoResources key={step.id} node={step} subject={active.topic} />
            </div>

            {(step.phetSlug || step.sandboxType) && (
              <div className="mt-4 flex items-center justify-between rounded-xl border-2 border-[#FF7A1A]/50 bg-[var(--cta-pop-soft)] px-4 py-2 text-xs">
                <span className="font-semibold">Matched Interactive Lab</span>
                <Link href={step.phetSlug ? `/labs?phet=${encodeURIComponent(step.phetSlug)}` : `/labs?lab=${encodeURIComponent(step.sandboxType || "")}`} className="font-display font-extrabold text-[#FF7A1A] hover:underline">Open Lab →</Link>
              </div>
            )}

            <div className="mt-4 rounded-2xl border-[3px] border-[#B98EFF] bg-[var(--bg-canvas)] p-4">
              <p className="font-mono text-[10px] font-bold uppercase text-[#8B5CF6]">Topic Checkpoint · Milo Test</p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">Milo thinks: <em>&ldquo;{step.miloBelief}&rdquo;</em></p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <button type="button" onClick={() => { activateRoadmapAsStudySession(active, step.id); router.push(`/teach?node=${encodeURIComponent(step.id)}&from=learn`); }} className="inline-flex items-center gap-2 rounded-full bg-[#B98EFF] px-5 py-2 font-display text-xs font-extrabold text-[#181A2A]">
                  {active.completedStepIds.includes(step.id) ? "Retake Milo Test" : "Take Milo Test"} <ArrowRight className="h-3.5 w-3.5" />
                </button>
                {stepIdx < active.steps.length - 1 && (
                  <button type="button" onClick={() => setStepId(active.steps[stepIdx + 1].id)} className="rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 font-display text-xs font-bold">Next Topic →</button>
                )}
              </div>
            </div>
          </div>)}</div>);})}
        </div>

        </div>
    </div>
  );
}

export default function LearnRoadmapPage() {
  return (
    <AppShell subtitle="Learning Map" accent="teal" graphPaper>
      <Suspense fallback={<div className="py-16 text-center font-mono text-xs text-[var(--ink-muted)]">Opening roadmap...</div>}>
        <RoadmapInner />
      </Suspense>
    </AppShell>
  );
}
