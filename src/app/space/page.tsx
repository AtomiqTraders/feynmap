"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight, CheckCircle2, Compass, Pencil, Sparkles, TrendingUp, Wrench,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { getLearnerSnapshot, LearnerSnapshot, saveProfile } from "@/lib/progress";

export default function SpacePage() {
  const [snap, setSnap] = useState<LearnerSnapshot | null>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");

  useEffect(() => {
    const s = getLearnerSnapshot();
    setSnap(s); setName(s.profile.name); setGoal(s.profile.goal);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveProfile({ name: name.trim(), goal: goal.trim() });
    setSnap(getLearnerSnapshot()); setEditing(false);
  };
  if (!snap) {
    return (
      <AppShell subtitle="My Space" accent="purple" graphPaper>
        <div className="py-16 text-center font-mono text-xs text-[var(--ink-muted)]">Loading your space...</div>
      </AppShell>
    );
  }
  const displayName = snap.profile.name || "Independent Learner";

  return (
    <AppShell subtitle="My Space" accent="purple" graphPaper>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">Personal Space {snap.gradeLevel ? `· ${snap.gradeLevel}` : "· Self-Paced"}</p>
            <h1 className="mt-1 font-display text-3xl font-extrabold sm:text-4xl">{displayName}&apos;s <span className="marker-highlight" style={{ "--marker-color": "#B98EFF" } as React.CSSProperties}>Space</span></h1>
            {snap.profile.goal && <p className="mt-1 text-sm text-[var(--ink-muted)]">Focus: {snap.profile.goal}</p>}
          </div>
          <button type="button" onClick={() => setEditing((v) => !v)} className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-display text-xs font-bold"><Pencil className="h-3.5 w-3.5" /> {editing ? "Cancel" : "Edit"}</button>
        </div>
        {editing && (
          <form onSubmit={handleSave} className="grid gap-2.5 rounded-2xl border-2 border-[#B98EFF] bg-[var(--bg-surface)] p-4 sm:grid-cols-3">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name or handle" className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs outline-none focus:border-[#B98EFF]" />
            <input value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Current goal (e.g., Ship trading bot)" className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs outline-none focus:border-[#B98EFF]" />
            <button type="submit" className="rounded-full bg-[#B98EFF] px-4 py-2 font-display text-xs font-extrabold text-[#181A2A]">Save Profile</button>
          </form>
        )}
        <section className="rounded-2xl border-[3px] border-[#B98EFF] bg-[var(--bg-surface)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B98EFF]/25 px-3 py-0.5 font-mono text-[11px] font-bold"><Sparkles className="h-3.5 w-3.5 text-[#8B5CF6]" /> Milo Level {snap.level}</span>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold">{snap.title}</h2>
            </div>
            <div className="text-right font-mono text-xs">
              <p className="font-bold">{snap.xp} / {snap.nextXp} XP</p>
              <p className="text-[11px] text-[var(--ink-muted)]">Avg Mastery {snap.avgMastery}%</p>
            </div>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"><div className="h-full rounded-full bg-[#B98EFF] transition-all" style={{ width: `${snap.levelPct}%` }} /></div>
          <p className="mt-3 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs leading-relaxed"><strong className="font-display text-[#8B5CF6]">Milo&apos;s Verdict:</strong> &ldquo;{snap.verdict}&rdquo;</p>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl bg-[var(--bg-canvas)] p-3"><p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">Verified</p><p className="font-display text-xl font-extrabold">{snap.verifiedCount}</p></div>
            <div className="rounded-xl bg-[var(--bg-canvas)] p-3"><p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">Builds</p><p className="font-display text-xl font-extrabold">{snap.builds.length}</p></div>
            <div className="rounded-xl bg-[var(--bg-canvas)] p-3"><p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">Roadmaps</p><p className="font-display text-xl font-extrabold">{snap.roadmaps.length}</p></div>
            <div className="rounded-xl bg-[var(--bg-canvas)] p-3"><p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">Trend</p><p className="font-display text-xl font-extrabold">{snap.improvementDelta === null ? "—" : `${snap.improvementDelta >= 0 ? "+" : ""}${snap.improvementDelta}%`}</p></div>
          </div>
        </section>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="space-y-3 rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 font-display text-lg font-extrabold"><Wrench className="h-4 w-4 text-[#14B8A6]" /> Currently Building</h3>
              <Link href="/build" className="font-mono text-[11px] font-bold text-[#0EA5A4] hover:underline">+ New Build</Link>
            </div>
            {snap.builds.length === 0 ? (
              <div className="rounded-xl border-2 border-dashed border-[var(--border-subtle)] p-5 text-center text-xs text-[var(--ink-muted)]">No active builds yet. <Link href="/build" className="font-bold text-[#14B8A6] underline">Start a blueprint →</Link></div>
            ) : (
              <div className="space-y-2.5">
                {snap.builds.slice(0, 4).map((b) => {
                  const pct = Math.round((b.completedIds.length / Math.max(1, b.milestones.length)) * 100);
                  const next = b.milestones.find((m) => !b.completedIds.includes(m.id));
                  return (
                    <div key={b.id} className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">{b.level} · {b.completedIds.length}/{b.milestones.length} done</span>
                          <p className="truncate font-display text-sm font-extrabold">{b.project}</p>
                        </div>
                        <Link href={`/build/blueprint?id=${encodeURIComponent(b.id)}`} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#14B8A6] px-3 py-1 font-display text-[11px] font-extrabold text-[#181A2A]">Resume <ArrowRight className="h-3 w-3" /></Link>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"><div className="h-full rounded-full bg-[#14B8A6]" style={{ width: `${Math.max(4, pct)}%` }} /></div>
                      <p className="mt-1.5 truncate text-[11px] text-[var(--ink-muted)]">{next ? `Next: ${next.label}` : "All milestones verified!"}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
          <section className="space-y-3 rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 font-display text-lg font-extrabold"><Compass className="h-4 w-4 text-[#2B3CF0]" /> Learning Roadmaps</h3>
              <Link href="/learn" className="font-mono text-[11px] font-bold text-[#2B3CF0] hover:underline">+ New Topic</Link>
            </div>
            {snap.roadmaps.length === 0 ? (
              <div className="rounded-xl border-2 border-dashed border-[var(--border-subtle)] p-5 text-center text-xs text-[var(--ink-muted)]">No roadmaps yet. <Link href="/learn" className="font-bold text-[#2B3CF0] underline">Map a topic →</Link></div>
            ) : (
              <div className="space-y-2.5">
                {snap.roadmaps.slice(0, 4).map((r) => {
                  const pct = Math.round((r.completedStepIds.length / Math.max(1, r.steps.length)) * 100);
                  const next = r.steps.find((s) => !r.completedStepIds.includes(s.id));
                  return (
                    <div key={r.id} className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">{r.levelLabel} · {r.completedStepIds.length}/{r.steps.length} done</span>
                          <p className="truncate font-display text-sm font-extrabold">{r.topic}</p>
                        </div>
                        <Link href={`/learn/roadmap?id=${encodeURIComponent(r.id)}`} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FF7A1A] px-3 py-1 font-display text-[11px] font-extrabold text-[#181A2A]">Continue <ArrowRight className="h-3 w-3" /></Link>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"><div className="h-full rounded-full bg-[#2ECC71]" style={{ width: `${Math.max(4, pct)}%` }} /></div>
                      <p className="mt-1.5 truncate text-[11px] text-[var(--ink-muted)]">{next ? `Up next: ${next.label}` : "Roadmap mastered!"}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
        <section className="space-y-3 rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 font-display text-lg font-extrabold"><TrendingUp className="h-4 w-4 text-[#2ECC71]" /> Improvement According to Milo</h3>
            <Link href="/teach" className="font-mono text-[11px] font-bold text-[#8B5CF6] hover:underline">Teach Milo →</Link>
          </div>
          {snap.attempts.length === 0 ? (
            <p className="rounded-xl border-2 border-dashed border-[var(--border-subtle)] p-4 text-center text-xs text-[var(--ink-muted)]">Complete your first teach-back with Milo and your mastery curve will appear here.</p>
          ) : (
            <div className="space-y-3">
              <div className="flex h-24 items-end gap-2 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 pt-4 pb-2">
                {[...snap.attempts].slice(0, 10).reverse().map((a) => (
                  <div key={a.id} title={`${a.nodeLabel}: ${a.masteryScore}%`} className="flex flex-1 flex-col items-center gap-1">
                    <span className="font-mono text-[9px] font-bold text-[var(--ink-muted)]">{a.masteryScore}</span>
                    <div className={`w-full max-w-[28px] rounded-t-md ${a.passed ? "bg-[#2ECC71]" : "bg-[#FFC119]"}`} style={{ height: `${Math.max(10, Math.round(a.masteryScore * 0.56))}px` }} />
                  </div>
                ))}
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {snap.attempts.slice(0, 6).map((a) => (
                  <div key={a.id} className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-display font-bold">{a.nodeLabel}</p>
                      <p className="truncate font-mono text-[10px] text-[var(--ink-muted)]">{a.subject}</p>
                    </div>
                    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${a.passed ? "bg-[var(--node-fixed-soft)] text-[var(--node-fixed)]" : "bg-[var(--node-shaky-soft)] text-[var(--node-shaky)]"}`}>{a.passed && <CheckCircle2 className="h-3 w-3" />} {a.masteryScore}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
