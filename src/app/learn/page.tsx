"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, GraduationCap, Loader2, Rocket, Sparkles, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { LearnBuildSwitch } from "@/components/LearnBuildSwitch";
import {
  deleteLearnRoadmap, LEARNING_STARTERS, LearnMode, LearnRoadmap,
  loadLearnRoadmaps, setActiveLearnRoadmapId,
} from "@/lib/learn";
import { dismissBanner, runLearnJob, updateLearnDraft, useWorkspace } from "@/lib/workspaceStore";
import { beginRouteOpen } from "@/lib/routeOpen";

const SCHOOL_PRESETS = ["Class 1–5", "Class 6–8", "Class 9–10", "Class 11–12", "College / Uni"];
const SCHOOL_DEPTHS = ["Core Basics", "Exam Ready", "Deep Intuition"];
const SELF_PATHS = ["Basic to Master", "Basic to Intermediate", "Intermediate to Master", "Advanced to Master"];

export default function LearnAnythingPage() {
  const router = useRouter();
  const ws = useWorkspace();
  const [gradeLevel, setGradeLevel] = useState("");
  const [roadmaps, setRoadmaps] = useState<LearnRoadmap[]>([]);

  useEffect(() => {
    setRoadmaps(loadLearnRoadmaps());
    try { const saved = window.localStorage.getItem("feynmap-grade-level-v1"); if (saved) setGradeLevel(saved); } catch {}
  }, [ws.learnStatus]);

  const buildRoadmap = async (o?: { topic: string; mode: LearnMode; gradeLevel?: string; targetDepth?: string }) => {
    const mode = o?.mode ?? ws.learnMode;
    const id = await runLearnJob({
      topic: o?.topic ?? ws.learnTopic,
      mode,
      gradeLevel: mode === "school" ? (o?.gradeLevel ?? gradeLevel) : "",
      targetDepth: o?.targetDepth ?? (mode === "self-learner" ? ws.learnSelfPath : ws.learnSchoolDepth),
    });
    if (id && typeof window !== "undefined" && window.location.pathname === "/learn") {
      router.push(`/learn/roadmap?id=${encodeURIComponent(id)}`);
    }
  };

  const loading = ws.learnStatus === "building";

  return (
    <AppShell subtitle="Learn Anything" accent="teal" graphPaper>
      <div className="mb-5"><LearnBuildSwitch active="learn" /></div>
      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-7">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">Roadmaps · Direct Videos · Milo Tests</p>
            <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              <span className="marker-highlight" style={{ "--marker-color": "#14B8A6" } as React.CSSProperties}>Learn</span> Anything
            </h1>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">Pick any topic. Study at your class standard—or use <strong>Self-Learner (Basic → Master)</strong> with videos and a Milo test after every step.</p>
          </div>

          {ws.learnStatus === "done" && ws.lastLearnId && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#14B8A6] bg-[var(--bg-surface)] px-4 py-3 text-xs">
              <span className="flex items-center gap-1.5 font-display font-extrabold text-[#0EA5A4]"><CheckCircle2 className="h-4 w-4 shrink-0" /> Roadmap ready: {ws.lastLearnTitle}</span>
              <Link href={`/learn/roadmap?id=${encodeURIComponent(ws.lastLearnId)}`} data-open-label={`Opening ${ws.lastLearnTitle}`} onClick={() => dismissBanner("learn")} className="inline-flex items-center gap-1 rounded-full bg-[#14B8A6] px-3.5 py-1.5 font-display text-xs font-extrabold text-[#181A2A]">Open <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
          )}

          <form onSubmit={(e) => { e.preventDefault(); void buildRoadmap(); }} className="space-y-4 rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="grid grid-cols-2 gap-2 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1.5">
              <button type="button" onClick={() => updateLearnDraft({ learnMode: "self-learner" })} className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 font-display text-xs font-extrabold sm:text-sm ${ws.learnMode === "self-learner" ? "bg-[#14B8A6] text-[#181A2A]" : "text-[var(--ink-muted)]"}`}><Rocket className="h-4 w-4" /> Self-Learner</button>
              <button type="button" onClick={() => updateLearnDraft({ learnMode: "school" })} className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 font-display text-xs font-extrabold sm:text-sm ${ws.learnMode === "school" ? "bg-[#2B3CF0] text-white" : "text-[var(--ink-muted)]"}`}><GraduationCap className="h-4 w-4" /> Class / Standard</button>
            </div>

            <div>
              <label className="mb-1.5 block font-display text-xs font-extrabold uppercase">Topic to Learn</label>
              <input value={ws.learnTopic} onChange={(e) => updateLearnDraft({ learnTopic: e.target.value })} placeholder="e.g., AI Agents, Algorithmic Trading, Physics, Python..." className="w-full rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[#14B8A6]" />
            </div>

            {ws.learnMode === "self-learner" ? (
              <div className="space-y-2 rounded-xl border-2 border-[#14B8A6]/40 bg-[var(--bg-canvas)] p-3.5">
                <div className="flex flex-wrap justify-between gap-1 text-xs"><span className="font-display font-extrabold">Self-Learner Track</span><span className="font-mono text-[10px] font-bold text-[#0EA5A4]">Basic → Master</span></div>
                <div className="flex flex-wrap gap-1.5">
                  {SELF_PATHS.map((p) => (
                    <button key={p} type="button" onClick={() => updateLearnDraft({ learnSelfPath: p })} className={`rounded-full border px-3 py-1 font-mono text-[11px] font-bold ${ws.learnSelfPath === p ? "border-[#14B8A6] bg-[#14B8A6] text-[#181A2A]" : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)]"}`}>{p}</button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 rounded-xl border-2 border-[#2B3CF0]/35 bg-[var(--bg-canvas)] p-3.5">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <input value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)} placeholder="Class / Standard (e.g., Class 9)" className="w-full rounded-lg border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs outline-none focus:border-[#2B3CF0]" />
                  <div className="flex flex-wrap items-center gap-1.5">
                    {SCHOOL_DEPTHS.map((d) => (
                      <button key={d} type="button" onClick={() => updateLearnDraft({ learnSchoolDepth: d })} className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold ${ws.learnSchoolDepth === d ? "border-[#2B3CF0] bg-[#2B3CF0] text-white" : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)]"}`}>{d}</button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SCHOOL_PRESETS.map((p) => (
                    <button key={p} type="button" onClick={() => setGradeLevel(p)} className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${gradeLevel === p ? "border-[#2B3CF0] bg-[#2B3CF0] text-white" : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)]"}`}>{p}</button>
                  ))}
                </div>
              </div>
            )}

            {ws.learnError && <p className="rounded-xl bg-[var(--node-root-soft)] p-3 text-xs font-semibold text-[var(--node-root)]">{ws.learnError}</p>}
            <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF7A1A] px-6 py-3 font-display text-sm font-extrabold text-[#181A2A] disabled:opacity-60">
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Building roadmap (safe to switch tabs)...</> : <>Build Learning Roadmap <ArrowRight className="h-4 w-4" /></>}
            </button>
          </form>
        </div>

        <aside className="min-w-0 space-y-4 lg:col-span-5">
          {roadmaps.length > 0 && (
            <div className="rounded-2xl border-[3px] border-[#14B8A6] bg-[var(--bg-surface)] p-4">
              <p className="mb-2.5 font-mono text-[10px] font-bold uppercase text-[#0EA5A4]">Continue Saved Roadmaps ({roadmaps.length})</p>
              <div className="space-y-2">
                {roadmaps.map((rm) => (
                  <div key={rm.id} className="flex items-center justify-between gap-2 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-xs hover:border-[#14B8A6]">
                    <button type="button" onClick={() => { beginRouteOpen(`Opening ${rm.topic}`, "#14B8A6"); setActiveLearnRoadmapId(rm.id); router.push(`/learn/roadmap?id=${encodeURIComponent(rm.id)}`); }} className="min-w-0 flex-1 text-left">
                      <p className="truncate font-display text-sm font-extrabold">{rm.topic}</p>
                      <p className="font-mono text-[10px] text-[var(--ink-muted)]">{rm.levelLabel} · {rm.completedStepIds.length}/{rm.steps.length} Milo verified</p>
                    </button>
                    <button type="button" aria-label="Delete" onClick={() => setRoadmaps(deleteLearnRoadmap(rm.id))} className="p-1 text-[var(--ink-muted)] hover:text-[var(--node-root)]"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[var(--ink-muted)]"><Sparkles className="h-3.5 w-3.5 text-[#14B8A6]" /> Quick-Start Topics</p>
            <div className="mt-3 grid gap-2">
              {LEARNING_STARTERS.map((s) => (
                <button key={s.topic} type="button" disabled={loading} onClick={() => { updateLearnDraft({ learnTopic: s.topic, learnMode: s.mode }); void buildRoadmap({ topic: s.topic, mode: s.mode, gradeLevel: s.mode === "school" ? s.levelLabel : "", targetDepth: s.mode === "self-learner" ? s.levelLabel : "Core Basics" }); }} className="flex items-center justify-between gap-2 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-left hover:border-[#14B8A6] disabled:opacity-50">
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">{s.tag} · {s.levelLabel}</span>
                    <p className="truncate font-display text-sm font-extrabold">{s.topic}</p>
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
