"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, ExternalLink,
  Map as MapIcon, PlayCircle, Wrench,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { VideoResources } from "@/components/VideoResources";
import {
  activateBlueprintAsSession, BuildBlueprint, BuildStage,
  getActiveBlueprint, setActiveBlueprintId, syncBlueprintProgress,
} from "@/lib/build";

const STAGE_UI: Record<BuildStage, { badge: string; ring: string; dot: string }> = {
  Setup: { badge: "bg-[#2B3CF0]/15 text-[#2B3CF0] dark:text-[#7D8BFF]", ring: "border-[#2B3CF0]", dot: "bg-[#2B3CF0]" },
  Core: { badge: "bg-[#2ECC71]/20 text-[#1C9650] dark:text-[#2ECC71]", ring: "border-[#2ECC71]", dot: "bg-[#2ECC71]" },
  Polish: { badge: "bg-[#FF7A1A]/20 text-[#C85600] dark:text-[#FF9547]", ring: "border-[#FF7A1A]", dot: "bg-[#FF7A1A]" },
  Ship: { badge: "bg-[#B98EFF]/25 text-[#6932C7] dark:text-[#D1B4FF]", ring: "border-[#B98EFF]", dot: "bg-[#B98EFF]" },
};
function BlueprintInner() {
  const router = useRouter();
  const idParam = useSearchParams().get("id");
  const [bp, setBp] = useState<BuildBlueprint | null>(null);
  const [openId, setOpenId] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const found = getActiveBlueprint(idParam);
    if (found) {
      setActiveBlueprintId(found.id);
      const synced = syncBlueprintProgress(found);
      setBp(synced);
      const next = synced.milestones.find((m) => !synced.completedIds.includes(m.id));
      setOpenId(next?.id ?? synced.milestones[0]?.id ?? "");
    }
    setReady(true);
  }, [idParam]);

  if (!ready) return <div className="py-16 text-center font-mono text-xs text-[var(--ink-muted)]">Loading blueprint...</div>;
  if (!bp || !bp.milestones.length) {
    return (
      <div className="mx-auto max-w-md space-y-4 py-16 text-center">
        <h1 className="font-display text-2xl font-extrabold">No blueprint loaded yet</h1>
        <Link href="/build" className="inline-flex items-center gap-2 rounded-full bg-[#14B8A6] px-6 py-3 font-display text-sm font-extrabold text-[#181A2A]"><ArrowLeft className="h-4 w-4" /> Go to Build Anything</Link>
      </div>
    );
  }

  const pct = Math.round((bp.completedIds.length / bp.milestones.length) * 100);
  const focusId = openId || bp.milestones[0].id;
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/build" className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-display text-xs font-bold"><ArrowLeft className="h-3.5 w-3.5" /> New Project</Link>
        <button type="button" onClick={() => { activateBlueprintAsSession(bp, focusId); router.push("/map"); }} className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2ECC71] bg-[var(--bg-surface)] px-3.5 py-1.5 font-display text-xs font-extrabold"><MapIcon className="h-3.5 w-3.5 text-[#2ECC71]" /> Open in Graph →</button>
      </div>
      <div>
        <span className="font-mono text-[11px] font-bold uppercase text-[#0EA5A4]">Build Blueprint · {bp.level}</span>
        <h1 className="mt-1 font-display text-2xl font-extrabold sm:text-4xl">{bp.project}</h1>
        <p className="mt-1.5 text-sm text-[var(--ink-muted)]">{bp.overview}</p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {bp.stack.map((t) => <span key={t} className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-[10px] font-bold">{t}</span>)}
        </div>
      </div>
      <div className="rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-1.5 text-[var(--ink-muted)]"><Wrench className="h-4 w-4 shrink-0 text-[#14B8A6]" /> {bp.architecture}</span>
          <span className="font-mono font-bold">{bp.completedIds.length}/{bp.milestones.length} Milo Verified ({pct}%)</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"><div className="h-full rounded-full bg-[#14B8A6] transition-all" style={{ width: `${Math.max(4, pct)}%` }} /></div>
      </div>
      <div className="space-y-3">
        <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">Build Milestones (Tap to expand)</p>
        {bp.milestones.map((m, idx) => {
          const open = m.id === openId;
          const done = bp.completedIds.includes(m.id);
          const ui = STAGE_UI[m.stage];
          const nextM = bp.milestones[idx + 1];
          return (
            <div key={m.id} className={`overflow-hidden rounded-2xl border-[3px] bg-[var(--bg-surface)] ${open ? `${ui.ring} shadow-md` : done ? "border-[#2ECC71]/70" : "border-[var(--border-subtle)]"}`}>
              <button type="button" onClick={() => setOpenId((p) => (p === m.id ? "" : m.id))} className="flex w-full items-start gap-3 p-4 text-left">
                <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-extrabold text-white ${done ? "bg-[#2ECC71]" : ui.dot}`}>{done ? "✓" : m.order}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${ui.badge}`}>{m.stage}</span>
                      {done && <span className="inline-flex items-center gap-1 rounded-full bg-[var(--node-fixed-soft)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--node-fixed)]"><CheckCircle2 className="h-3 w-3" /> Verified</span>}
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--ink-muted)]">{m.estimatedTime} <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} /></span>
                  </div>
                  <p className="mt-1 font-display text-base font-extrabold">{m.label}</p>
                  {!open && <p className="mt-0.5 line-clamp-2 text-xs text-[var(--ink-muted)]">{m.summary}</p>}
                </div>
              </button>
              {open && (
                <div className="space-y-4 border-t-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55 p-4">
                  <p className="text-sm text-[var(--ink-muted)]">{m.summary}</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"><p className="font-mono text-[10px] font-bold uppercase text-[#0EA5A4]">Concepts Needed</p><p className="mt-1 text-xs">{m.conceptsNeeded}</p></div>
                    <div className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"><p className="font-mono text-[10px] font-bold uppercase text-[#FF7A1A]">How to Build</p><p className="mt-1 text-xs">{m.howToBuild}</p></div>
                  </div>
                  <div className="rounded-xl border-2 border-[var(--border-subtle)] bg-[#191D2E] p-3 text-[#F5F4F0]">
                    <p className="mb-1.5 font-mono text-[10px] font-bold uppercase text-[#14B8A6]">Starter Snippet / Steps</p>
                    <pre className="overflow-x-auto font-mono text-xs leading-relaxed whitespace-pre-wrap">{m.starterSnippet}</pre>
                  </div>
                  <p className="rounded-xl bg-[var(--node-shaky-soft)] px-3 py-2 text-xs"><strong>Watch out:</strong> {m.pitfall}</p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">Direct Video Links</span>
                      <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(m.videoQuery || `${bp.project} ${m.label}`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#FF7A1A] hover:underline"><PlayCircle className="h-3.5 w-3.5" /> Open YouTube <ExternalLink className="h-3 w-3" /></a>
                    </div>
                    <VideoResources key={m.id} node={m} subject={bp.project} />
                  </div>
                  <div className="rounded-2xl border-[3px] border-[#B98EFF] bg-[var(--bg-surface)] p-4">
                    <p className="font-mono text-[10px] font-bold uppercase text-[#8B5CF6]">Anti-Copy-Paste Check · Teach Milo</p>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">Milo thinks: <em>&ldquo;{m.miloBelief}&rdquo;</em></p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <button type="button" onClick={() => { activateBlueprintAsSession(bp, m.id); router.push(`/teach?node=${encodeURIComponent(m.id)}&from=build`); }} className="inline-flex items-center gap-2 rounded-full bg-[#B98EFF] px-5 py-2 font-display text-xs font-extrabold text-[#181A2A]">{done ? "Retake Milo Check" : "Prove It to Milo"} <ArrowRight className="h-3.5 w-3.5" /></button>
                      {nextM && <button type="button" onClick={() => setOpenId(nextM.id)} className="rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 font-display text-xs font-bold">Next Milestone →</button>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function BuildBlueprintPage() {
  return (
    <AppShell subtitle="Build Blueprint" accent="teal" graphPaper>
      <Suspense fallback={<div className="py-16 text-center font-mono text-xs text-[var(--ink-muted)]">Opening blueprint...</div>}><BlueprintInner /></Suspense>
    </AppShell>
  );
}
