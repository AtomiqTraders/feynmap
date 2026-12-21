"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight, Camera, Compass, FlaskConical, Mic, Play, Sparkles, TrendingUp, Wrench,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SplashLoader } from "@/components/SplashLoader";
import { DEMO_CASES } from "@/lib/demos";
import { getLearnerSnapshot } from "@/lib/progress";
import { saveSession } from "@/lib/session";

const FEATURES = [
  { n: "01", href: "/check", color: "#2B3CF0", Icon: Camera, title: "Check (Text + Photo)", desc: "Paste work or snap a notebook photo. Grade-calibrated prerequisite maps—never over-abstracted." },
  { n: "02", href: "/learn", color: "#14B8A6", Icon: Compass, title: "Learn Anything", desc: "Self-Learner (Basic → Master) or Class roadmaps with inline steps, videos, and Milo tests." },
  { n: "03", href: "/build", color: "#0EA5A4", Icon: Wrench, title: "Build Anything", desc: "Real project blueprints with architecture, starter snippets, pitfalls, and anti-copy-paste checks." },
  { n: "04", href: "/labs", color: "#FF7A1A", Icon: FlaskConical, title: "23 Free STEM Labs", desc: "20 verified PhET HTML5 simulations + 4 Break-It sandboxes running locally at zero token cost." },
  { n: "05", href: "/teach", color: "#B98EFF", Icon: Mic, title: "Milo Teach-Back", desc: "Type or speak out loud to Milo. Pass a fresh transfer check using only what you taught." },
  { n: "06", href: "/space", color: "#2ECC71", Icon: TrendingUp, title: "My Space", desc: "Track your live Milo level, active builds, roadmaps, and real mastery improvement over time." },
];

interface ResumeCard {
  kind: string;
  title: string;
  meta: string;
  href: string;
  levelLabel: string;
}

export default function HomePage() {
  const router = useRouter();
  const [showSplash, setShowSplash] = useState(false);
  const [resume, setResume] = useState<ResumeCard | null>(null);

  useEffect(() => {
    try {
      if (!sessionStorage.getItem("feynmap-booted-v1")) setShowSplash(true);
    } catch {}
    const snap = getLearnerSnapshot();
    const b = snap.builds[0];
    const r = snap.roadmaps[0];
    const lvl = `Milo Lv ${snap.level} · ${snap.title}`;
    if (b && (!r || b.updatedAt >= r.updatedAt)) {
      setResume({
        kind: "Active Build",
        title: b.project,
        meta: `${b.completedIds.length}/${b.milestones.length} milestones verified`,
        href: `/build/blueprint?id=${encodeURIComponent(b.id)}`,
        levelLabel: lvl,
      });
    } else if (r) {
      setResume({
        kind: "Active Roadmap",
        title: r.topic,
        meta: `${r.completedStepIds.length}/${r.steps.length} steps verified`,
        href: `/learn/roadmap?id=${encodeURIComponent(r.id)}`,
        levelLabel: lvl,
      });
    } else if (snap.checkedCount > 0 || snap.attempts.length > 0) {
      setResume({
        kind: "Continue Studying",
        title: "Open Your Personal Space",
        meta: `${snap.verifiedCount} concepts verified · ${snap.avgMastery}% avg mastery`,
        href: "/space",
        levelLabel: lvl,
      });
    }
  }, []);

  const finishSplash = useCallback(() => {
    setShowSplash(false);
    try { sessionStorage.setItem("feynmap-booted-v1", "1"); } catch {}
  }, []);

  const openDemo = (demo: (typeof DEMO_CASES)[number]) => {
    saveSession({
      id: `demo-${demo.id}`,
      gradeLevel: demo.precomputed.gradeLevel || "Self-Paced",
      problem: demo.problem,
      studentWork: demo.studentWork,
      diagnosis: demo.precomputed,
      repairedIds: [],
      updatedAt: Date.now(),
    });
    router.push("/map");
  };

  return (
    <>
      {showSplash && <SplashLoader onDone={finishSplash} />}
      <AppShell subtitle="Home" accent="ink" graphPaper>
        <div className="mx-auto max-w-5xl space-y-8">
          <section className="space-y-5 pt-1">
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold">
              <span className="rounded-full bg-[#FF7A1A] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#181A2A]">OPEN OS</span>
              <span className="truncate">Check · Learn · Build · 23 Free Labs · Milo</span>
            </div>

            <h1 className="max-w-3xl font-display text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Learn, build, and{" "}
              <span className="marker-highlight" style={{ "--marker-color": "#FF7A1A" } as React.CSSProperties}>debug</span>{" "}
              how you actually think.
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
              FeynMap replaces passive AI answers with grade-calibrated prerequisite maps, self-learner roadmaps, guided project blueprints, 23 free simulations, and <strong className="text-[var(--ink-primary)]">Milo</strong>—the AI student you teach back until concepts actually click.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/check" className="inline-flex items-center gap-2 rounded-full bg-[#181A2A] px-6 py-3.5 font-display text-sm font-extrabold text-[#F5F4F0] transition hover:brightness-110 dark:bg-[#F5F4F0] dark:text-[#181A2A]">
                Check an idea <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/learn" className="inline-flex items-center gap-2 rounded-full bg-[#14B8A6] px-6 py-3.5 font-display text-sm font-extrabold text-[#181A2A] transition hover:brightness-105">
                Learn or Build Anything
              </Link>
              <Link href="/labs" className="inline-flex items-center gap-2 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3.5 font-display text-sm font-bold hover:border-[var(--ink-primary)]">
                23 Free Labs
              </Link>
            </div>
          </section>

          {resume && (
            <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[3px] border-[#14B8A6] bg-[var(--bg-surface)] px-4 py-3.5">
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-bold uppercase text-[#0EA5A4]">
                  Pick Up Where You Left Off · {resume.kind} · {resume.levelLabel}
                </p>
                <p className="mt-0.5 truncate font-display text-base font-extrabold">{resume.title}</p>
                <p className="font-mono text-[11px] text-[var(--ink-muted)]">{resume.meta}</p>
              </div>
              <div className="flex items-center gap-2">
                <Link href={resume.href} className="inline-flex items-center gap-1.5 rounded-full bg-[#14B8A6] px-4 py-2 font-display text-xs font-extrabold text-[#181A2A]">
                  <Play className="h-3.5 w-3.5" /> Resume
                </Link>
                <Link href="/space" className="rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 font-display text-xs font-bold">
                  My Space
                </Link>
              </div>
            </section>
          )}

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">Inside the FeynMap Study OS</p>
              <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--ink-muted)]">4-Provider Free Cascade</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ n, href, color, Icon, title, desc }) => (
                <Link key={n} href={href} className="group flex flex-col justify-between rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition hover:-translate-y-0.5 hover:border-[var(--ink-primary)]">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ backgroundColor: color }}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="font-mono text-xs font-bold text-[var(--ink-muted)]">{n}</span>
                    </div>
                    <h2 className="mt-3 font-display text-base font-extrabold">{title}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">{desc}</p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 font-display text-xs font-extrabold group-hover:underline" style={{ color }}>
                    Open <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <section className="space-y-3 rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
                <Sparkles className="h-3.5 w-3.5 text-[#FF7A1A]" /> 3-Second Instant Map Demos (Zero API Wait)
              </p>
              <Link href="/space" className="font-mono text-[11px] font-bold text-[#8B5CF6] hover:underline">Open My Space →</Link>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {DEMO_CASES.map((d) => (
                <button key={d.id} type="button" onClick={() => openDemo(d)} className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-left transition hover:border-[#2ECC71]">
                  <span className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">{d.badge}</span>
                  <p className="mt-0.5 font-display text-sm font-extrabold">{d.precomputed.misconceptionTitle}</p>
                  <p className="mt-1 line-clamp-1 text-xs text-[var(--ink-muted)]">{d.precomputed.targetConcept}</p>
                </button>
              ))}
            </div>
          </section>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[var(--border-subtle)] pt-4 text-xs text-[var(--ink-muted)]">
            <span className="font-mono text-[11px]">PhET HTML5 · Keyless YouTube · Gemini ↔ Groq ↔ NVIDIA ↔ OpenRouter</span>
            <Link href="/eval" className="font-display text-xs font-extrabold text-[var(--ink-primary)] hover:underline">
              15-Case Judge Benchmark →
            </Link>
          </footer>
        </div>
      </AppShell>
    </>
  );
}
