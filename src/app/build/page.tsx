"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2, Sparkles, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { LearnBuildSwitch } from "@/components/LearnBuildSwitch";
import {
  BUILD_STARTERS, BuildBlueprint, BuildLevel, deleteBlueprint,
  loadBlueprints, setActiveBlueprintId,
} from "@/lib/build";
import { dismissBanner, runBuildJob, updateBuildDraft, useWorkspace } from "@/lib/workspaceStore";
import { beginRouteOpen } from "@/lib/routeOpen";

const LEVELS: BuildLevel[] = ["Beginner", "Intermediate", "Builder"];

export default function BuildPage() {
  const router = useRouter();
  const ws = useWorkspace();
  const [saved, setSaved] = useState<BuildBlueprint[]>([]);

  useEffect(() => { setSaved(loadBlueprints()); }, [ws.buildStatus]);

  const generate = async (o?: { project: string; level: BuildLevel; stack: string }) => {
    const id = await runBuildJob({
      project: o?.project ?? ws.buildProject,
      level: o?.level ?? ws.buildLevel,
      stackInput: o?.stack ?? ws.buildStack,
    });
    if (id && typeof window !== "undefined" && window.location.pathname === "/build") {
      router.push(`/build/blueprint?id=${encodeURIComponent(id)}`);
    }
  };

  const loading = ws.buildStatus === "building";

  return (
    <AppShell subtitle="Build Anything" accent="teal" graphPaper>
      <div className="mb-5"><LearnBuildSwitch active="build" /></div>
      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-7">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">Guided Blueprints · Zero Blind Copy-Paste</p>
            <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              <span className="marker-highlight" style={{ "--marker-color": "#14B8A6" } as React.CSSProperties}>Build</span> Anything
            </h1>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">Describe any real project. Get milestones, starter snippets, video links, and a Milo check so you truly own what you ship.</p>
          </div>

          {ws.buildStatus === "done" && ws.lastBuildId && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#14B8A6] bg-[var(--bg-surface)] px-4 py-3 text-xs">
              <span className="flex items-center gap-1.5 font-display font-extrabold text-[#0EA5A4]"><CheckCircle2 className="h-4 w-4 shrink-0" /> Blueprint ready: {ws.lastBuildTitle}</span>
              <Link href={`/build/blueprint?id=${encodeURIComponent(ws.lastBuildId)}`} data-open-label={`Opening ${ws.lastBuildTitle}`} onClick={() => dismissBanner("build")} className="inline-flex items-center gap-1 rounded-full bg-[#14B8A6] px-3.5 py-1.5 font-display text-xs font-extrabold text-[#181A2A]">Open <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
          )}

          <form onSubmit={(e) => { e.preventDefault(); void generate(); }} className="space-y-4 rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div>
              <label className="mb-1.5 block font-display text-xs font-extrabold uppercase">What do you want to build?</label>
              <input value={ws.buildProject} onChange={(e) => updateBuildDraft({ buildProject: e.target.value })} placeholder="e.g., Telegram Trading Bot, Weather App, Mini Search Engine..." className="w-full rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[#14B8A6]" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-display text-xs font-extrabold uppercase">Your Level</label>
                <div className="flex flex-wrap gap-1.5">
                  {LEVELS.map((l) => (
                    <button key={l} type="button" onClick={() => updateBuildDraft({ buildLevel: l })} className={`rounded-full border px-3 py-1 font-mono text-[11px] font-bold ${ws.buildLevel === l ? "border-[#14B8A6] bg-[#14B8A6] text-[#181A2A]" : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-muted)]"}`}>{l}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block font-display text-xs font-extrabold uppercase">Stack / Materials (optional)</label>
                <input value={ws.buildStack} onChange={(e) => updateBuildDraft({ buildStack: e.target.value })} placeholder="e.g., Python, Next.js, Arduino" className="w-full rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs outline-none focus:border-[#14B8A6]" />
              </div>
            </div>
            {ws.buildError && <p className="rounded-xl bg-[var(--node-root-soft)] p-3 text-xs font-semibold text-[var(--node-root)]">{ws.buildError}</p>}
            <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF7A1A] px-6 py-3 font-display text-sm font-extrabold text-[#181A2A] disabled:opacity-60">
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Designing blueprint (safe to switch tabs)...</> : <>Generate Build Blueprint <ArrowRight className="h-4 w-4" /></>}
            </button>
          </form>
        </div>

        <aside className="min-w-0 space-y-4 lg:col-span-5">
          {saved.length > 0 && (
            <div className="rounded-2xl border-[3px] border-[#14B8A6] bg-[var(--bg-surface)] p-4">
              <p className="mb-2.5 font-mono text-[10px] font-bold uppercase text-[#0EA5A4]">Saved Blueprints ({saved.length})</p>
              <div className="space-y-2">
                {saved.map((bp) => (
                  <div key={bp.id} className="flex items-center justify-between gap-2 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs hover:border-[#14B8A6]">
                    <button type="button" onClick={() => { beginRouteOpen(`Opening ${bp.project}`, "#14B8A6"); setActiveBlueprintId(bp.id); router.push(`/build/blueprint?id=${encodeURIComponent(bp.id)}`); }} className="min-w-0 flex-1 text-left">
                      <p className="truncate font-display text-sm font-extrabold">{bp.project}</p>
                      <p className="font-mono text-[10px] text-[var(--ink-muted)]">{bp.level} · {bp.completedIds.length}/{bp.milestones.length} Milo verified</p>
                    </button>
                    <button type="button" aria-label="Delete" onClick={() => setSaved(deleteBlueprint(bp.id))} className="p-1 text-[var(--ink-muted)] hover:text-[var(--node-root)]"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[var(--ink-muted)]"><Sparkles className="h-3.5 w-3.5 text-[#14B8A6]" /> Quick-Start Projects</p>
            <div className="mt-3 grid gap-2">
              {BUILD_STARTERS.map((s) => (
                <button key={s.project} type="button" disabled={loading} onClick={() => { updateBuildDraft({ buildProject: s.project, buildLevel: s.level, buildStack: s.stack }); void generate(s); }} className="flex items-center justify-between gap-2 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-left hover:border-[#14B8A6] disabled:opacity-50">
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">{s.level} · {s.stack}</span>
                    <p className="truncate font-display text-sm font-extrabold">{s.project}</p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
                </button>
              ))}
            </div>
          </div>
        </aside>
      </section>
    </AppShell>
  );
}
