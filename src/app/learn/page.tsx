"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight, CheckCircle2, Compass, ExternalLink, GraduationCap,
  Loader2, Map as MapIcon, Rocket, Sparkles, Trash2, PlayCircle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { VideoResources } from "@/components/VideoResources";
import {
  activateRoadmapAsStudySession, deleteLearnRoadmap, getActiveLearnRoadmap,
  LEARNING_STARTERS, LearnMode, LearnRoadmap, LearnStage, loadLearnRoadmaps,
  saveLearnRoadmap, setActiveLearnRoadmapId, syncRoadmapProgressFromSession,
} from "@/lib/learn";

const SCHOOL_PRESETS = ["Class 1–5", "Class 6–8", "Class 9–10", "Class 11–12", "College / Uni"];
const SCHOOL_DEPTHS = ["Core Basics", "Exam Ready", "Deep Intuition"];
const SELF_PATHS = ["Basic to Master", "Basic to Intermediate", "Intermediate to Master", "Advanced to Master"];

const STAGE_UI: Record<LearnStage, { badge: string; ring: string; dot: string }> = {
  Basic: { badge: "bg-[#2B3CF0]/15 text-[#2B3CF0] dark:text-[#7D8BFF]", ring: "border-[#2B3CF0]", dot: "bg-[#2B3CF0]" },
  Intermediate: { badge: "bg-[#2ECC71]/20 text-[#1C9650] dark:text-[#2ECC71]", ring: "border-[#2ECC71]", dot: "bg-[#2ECC71]" },
  Advanced: { badge: "bg-[#FF7A1A]/20 text-[#C85600] dark:text-[#FF9547]", ring: "border-[#FF7A1A]", dot: "bg-[#FF7A1A]" },
  Master: { badge: "bg-[#B98EFF]/25 text-[#6932C7] dark:text-[#D1B4FF]", ring: "border-[#B98EFF]", dot: "bg-[#B98EFF]" },
};

export default function LearnAnythingPage() {
  const router = useRouter();
  const [mode, setMode] = useState<LearnMode>("self-learner");
  const [topic, setTopic] = useState("");
  const [gradeLevel, setGradeLevel] = useState("");
  const [schoolDepth, setSchoolDepth] = useState("Core Basics");
  const [selfPath, setSelfPath] = useState("Basic to Master");
  const [roadmaps, setRoadmaps] = useState<LearnRoadmap[]>([]);
  const [active, setActive] = useState<LearnRoadmap | null>(null);
  const [stepId, setStepId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const cur = getActiveLearnRoadmap();
    if (cur) {
      const synced = syncRoadmapProgressFromSession(cur);
      setActive(synced);
      setStepId(synced.steps[0]?.id ?? "");
    }
    setRoadmaps(loadLearnRoadmaps());
    try {
      const saved = window.localStorage.getItem("feynmap-grade-level-v1");
      if (saved) setGradeLevel(saved);
    } catch {}
  }, []);

  const step = useMemo(
    () => active?.steps.find((s) => s.id === stepId) ?? active?.steps[0] ?? null,
    [active, stepId]
  );
  const stepIdx = active && step ? active.steps.findIndex((s) => s.id === step.id) : 0;

  const buildRoadmap = async (o?: { topic: string; mode: LearnMode; gradeLevel?: string; targetDepth?: string }) => {
    const t = (o?.topic ?? topic).trim();
    const m = o?.mode ?? mode;
    if (!t) { setError("Type any topic you want to learn first."); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/learn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: t,
          mode: m,
          gradeLevel: m === "school" ? (o?.gradeLevel ?? gradeLevel) : "",
          targetDepth: o?.targetDepth ?? (m === "self-learner" ? selfPath : schoolDepth),
        }),
      });
      const json = (await res.json()) as { roadmap?: LearnRoadmap; error?: string };
      if (!res.ok || !json.roadmap) throw new Error(json.error || "Could not build roadmap.");
      const saved = saveLearnRoadmap(json.roadmap);
      setActive(saved);
      setStepId(saved.steps[0]?.id ?? "");
      setRoadmaps(loadLearnRoadmaps());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const pct = active?.steps.length ? Math.round((active.completedStepIds.length / active.steps.length) * 100) : 0;

  return (
    <AppShell subtitle="Learn Anything" accent="teal" graphPaper>
      <div className="space-y-6">
        <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 lg:col-span-7">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
                Roadmaps · Direct Videos · Milo Tests
              </p>
              <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                <span className="marker-highlight" style={{ "--marker-color": "#14B8A6" } as React.CSSProperties}>Learn</span> Anything
              </h1>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">
                Pick any topic. Study at your class standard—or use <strong>Self-Learner (Basic → Master)</strong> for a full path with approach tips, video links, and a Milo test after every step.
              </p>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); buildRoadmap(); }} className="space-y-4 rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="grid grid-cols-2 gap-2 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1.5">
                <button type="button" onClick={() => setMode("self-learner")} className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 font-display text-xs font-extrabold sm:text-sm ${mode === "self-learner" ? "bg-[#14B8A6] text-[#181A2A]" : "text-[var(--ink-muted)]"}`}>
                  <Rocket className="h-4 w-4" /> Self-Learner
                </button>
                <button type="button" onClick={() => setMode("school")} className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 font-display text-xs font-extrabold sm:text-sm ${mode === "school" ? "bg-[#2B3CF0] text-white" : "text-[var(--ink-muted)]"}`}>
                  <GraduationCap className="h-4 w-4" /> Class / Standard
                </button>
              </div>

              <div>
                <label className="mb-1.5 block font-display text-xs font-extrabold uppercase">Topic to Learn</label>
                <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g., AI Agents, Algorithmic Trading, Physics, Python..." className="w-full rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[#14B8A6]" />
              </div>

              {mode === "self-learner" ? (
                <div className="space-y-2 rounded-xl border-2 border-[#14B8A6]/40 bg-[var(--bg-canvas)] p-3.5">
                  <div className="flex flex-wrap justify-between gap-1 text-xs">
                    <span className="font-display font-extrabold">Self-Learner Track</span>
                    <span className="font-mono text-[10px] font-bold text-[#0EA5A4]">Basic → Master</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {SELF_PATHS.map((p) => (
                      <button key={p} type="button" onClick={() => setSelfPath(p)} className={`rounded-full border px-3 py-1 font-mono text-[11px] font-bold ${selfPath === p ? "border-[#14B8A6] bg-[#14B8A6] text-[#181A2A]" : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)]"}`}>{p}</button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5 rounded-xl border-2 border-[#2B3CF0]/35 bg-[var(--bg-canvas)] p-3.5">
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)} placeholder="Class / Standard (e.g., Class 9)" className="w-full rounded-lg border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs outline-none focus:border-[#2B3CF0]" />
                    <div className="flex flex-wrap items-center gap-1.5">
                      {SCHOOL_DEPTHS.map((d) => (
                        <button key={d} type="button" onClick={() => setSchoolDepth(d)} className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold ${schoolDepth === d ? "border-[#2B3CF0] bg-[#2B3CF0] text-white" : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)]"}`}>{d}</button>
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

              {error && <p className="rounded-xl bg-[var(--node-root-soft)] p-3 text-xs font-semibold text-[var(--node-root)]">{error}</p>}

              <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF7A1A] px-6 py-3 font-display text-sm font-extrabold text-[#181A2A] disabled:opacity-60">
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Mapping path...</> : <>Build Learning Roadmap <ArrowRight className="h-4 w-4" /></>}
              </button>
            </form>
          </div>

          <aside className="min-w-0 space-y-4 lg:col-span-5">
            <div className="rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                <Sparkles className="h-3.5 w-3.5 text-[#14B8A6]" /> Quick-Start Topics
              </p>
              <div className="mt-3 grid gap-2">
                {LEARNING_STARTERS.map((s) => (
                  <button key={s.topic} type="button" disabled={loading} onClick={() => { setTopic(s.topic); setMode(s.mode); buildRoadmap({ topic: s.topic, mode: s.mode, gradeLevel: s.mode === "school" ? s.levelLabel : "", targetDepth: s.mode === "self-learner" ? s.levelLabel : "Core Basics" }); }} className="flex items-center justify-between gap-2 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-left hover:border-[#14B8A6]">
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">{s.tag} · {s.levelLabel}</span>
                      <p className="truncate font-display text-sm font-extrabold">{s.topic}</p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
                  </button>
                ))}
              </div>
            </div>

            {roadmaps.length > 0 && (
              <div className="rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <p className="mb-2 font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">Saved Roadmaps ({roadmaps.length})</p>
                <div className="space-y-2">
                  {roadmaps.map((rm) => (
                    <div key={rm.id} className={`flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-xs ${rm.id === active?.id ? "border-[#14B8A6] bg-[var(--bg-canvas)]" : "border-[var(--border-subtle)]"}`}>
                      <button type="button" onClick={() => { setActiveLearnRoadmapId(rm.id); const synced = syncRoadmapProgressFromSession(rm); setActive(synced); setStepId(synced.steps[0]?.id ?? ""); }} className="min-w-0 flex-1 text-left">
                        <p className="truncate font-display font-extrabold">{rm.topic}</p>
                        <p className="font-mono text-[10px] text-[var(--ink-muted)]">{rm.completedStepIds.length}/{rm.steps.length} Milo verified</p>
                      </button>
                      <button type="button" aria-label="Delete" onClick={() => { const n = deleteLearnRoadmap(rm.id); setRoadmaps(n); if (active?.id === rm.id) { setActive(n[0] ?? null); setStepId(n[0]?.steps[0]?.id ?? ""); } }} className="p-1 text-[var(--ink-muted)] hover:text-[var(--node-root)]"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </section>

        {active && step && (
          <section className="space-y-5 border-t-2 border-[var(--border-subtle)] pt-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="font-mono text-[11px] font-bold uppercase text-[#0EA5A4]">{active.mode === "self-learner" ? `Self-Learner · ${active.levelLabel}` : active.levelLabel}</span>
                <h2 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">{active.topic}</h2>
                <p className="mt-1 max-w-3xl text-sm text-[var(--ink-muted)]">{active.overview}</p>
              </div>
              <button type="button" onClick={() => { activateRoadmapAsStudySession(active, step.id); router.push("/map"); }} className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2ECC71] bg-[var(--bg-surface)] px-4 py-2 font-display text-xs font-extrabold">
                <MapIcon className="h-3.5 w-3.5 text-[#2ECC71]" /> Open in Graph →
              </button>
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

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              <div className="min-w-0 space-y-2.5 lg:col-span-5">
                {active.steps.map((s) => {
                  const sel = s.id === step.id;
                  const done = active.completedStepIds.includes(s.id);
                  const ui = STAGE_UI[s.stage];
                  return (
                    <button key={s.id} type="button" onClick={() => setStepId(s.id)} className={`flex w-full items-start gap-3 rounded-2xl border-[3px] bg-[var(--bg-surface)] p-3.5 text-left ${sel ? `${ui.ring} shadow-md` : done ? "border-[#2ECC71]/70" : "border-[var(--border-subtle)]"}`}>
                      <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-extrabold text-white ${done ? "bg-[#2ECC71]" : ui.dot}`}>{done ? "✓" : s.order}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between gap-1">
                          <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${ui.badge}`}>{s.stage}</span>
                          <span className="font-mono text-[10px] text-[var(--ink-muted)]">{s.estimatedTime}</span>
                        </div>
                        <p className="mt-1 font-display text-sm font-extrabold">{s.label}</p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-[var(--ink-muted)]">{s.summary}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="min-w-0 lg:sticky lg:top-6 lg:col-span-7">
                <div className="rounded-2xl border-[3px] border-[#14B8A6] bg-[var(--bg-surface)] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase ${STAGE_UI[step.stage].badge}`}>Step {step.order} · {step.stage} · {step.estimatedTime}</span>
                    {active.completedStepIds.includes(step.id) && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--node-fixed-soft)] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--node-fixed)]"><CheckCircle2 className="h-3.5 w-3.5" /> Milo Verified</span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-extrabold">{step.label}</h3>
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
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
