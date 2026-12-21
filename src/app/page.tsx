"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  Compass,
  FlaskConical,
  GitBranch,
  History,
  MessageCircleHeart,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SplashLoader } from "@/components/SplashLoader";
import { HeroWordmark } from "@/components/HeroWordmark";
import { DEMO_CASES } from "@/lib/demos";
import { loadSession, saveSession, StudySession } from "@/lib/session";

const DEMO_CARD_THEMES = [
  {
    tabBg: "bg-[#2B3CF0] text-white",
    border: "border-[#2B3CF0] dark:border-[#5C6CFF]",
    tag: "Calculus",
  },
  {
    tabBg: "bg-[#FF7A1A] text-[#181A2A]",
    border: "border-[#FF7A1A]",
    tag: "Physics · PhET",
  },
  {
    tabBg: "bg-[#2ECC71] text-[#181A2A]",
    border: "border-[#2ECC71]",
    tag: "CS · Code",
  },
  {
    tabBg: "bg-[#FFC119] text-[#181A2A]",
    border: "border-[#FFC119]",
    tag: "Probability",
  },
];

const PIPELINE_STEPS = [
  {
    href: "/check",
    num: "01",
    title: "Check an Attempt",
    desc: "Paste any rough answer—math, science, code, or finance.",
    dot: "bg-[#2B3CF0]",
    Icon: Compass,
  },
  {
    href: "/map",
    num: "02",
    title: "Prerequisite Map + Videos",
    desc: "Trace the single root gap with direct YouTube lessons.",
    dot: "bg-[#2ECC71]",
    Icon: GitBranch,
  },
  {
    href: "/labs",
    num: "03",
    title: "23 Interactive Labs",
    desc: "20 verified PhET HTML5 sims + custom Break-It models.",
    dot: "bg-[#FF7A1A]",
    Icon: FlaskConical,
  },
  {
    href: "/teach",
    num: "04",
    title: "Teach Milo Back",
    desc: "Explain it simply—Milo tests your rule on a fresh problem.",
    dot: "bg-[#B98EFF]",
    Icon: MessageCircleHeart,
  },
];

export default function HomePage() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/") {
      setSplashKey(Date.now());
      setShowSplash(true);
    }
  }, [pathname]);
  const [savedSession, setSavedSession] = useState<StudySession | null>(null);
  const [splashKey, setSplashKey] = useState(() => Date.now());
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("feynmap-active-session-v1");
      if (raw) setSavedSession(loadSession());
    } catch {
      // ignore storage errors
    }
  }, []);

  const openDemo = (demoIndex: number) => {
    const demo = DEMO_CASES[demoIndex];
    saveSession({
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
      {showSplash && <SplashLoader key={splashKey} onDone={() => setShowSplash(false)} />}
      <AppShell subtitle="Home" accent="ink" graphPaper>
      {/* Responsive Wordmark Banner */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b-[2.5px] border-[var(--ink-primary)] pb-2.5">
        <div className="flex items-center gap-3 font-display text-4xl leading-none font-extrabold tracking-tighter sm:text-5xl lg:text-6xl">
          <span>
            feyn
            <span className="relative inline-block">
              map
              <span className="animate-feynmap-dot ml-1 inline-block h-3 w-3 rounded-full bg-[#FF7A1A] align-super sm:h-4 sm:w-4" />
            </span>
          </span>
          <span className="animate-feynmap-orb hidden items-center gap-1.5 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 sm:inline-flex">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2B3CF0]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#2ECC71]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF7A1A]" />
          </span>
        </div>

        <Link
          href="/labs"
          className="inline-flex max-w-full items-center gap-2 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1 pr-3.5 pl-1.5 text-xs font-semibold shadow-xs transition hover:border-[var(--ink-primary)]"
        >
          <span className="rounded-full bg-[#FF7A1A] px-2.5 py-0.5 font-display text-[10px] font-extrabold text-[#181A2A]">
            NEW
          </span>
          <span className="truncate">23 Interactive Labs · PhET + Break-It →</span>
        </Link>
      </div>

      {/* 2-Column Hero on Tablet / Laptop / Desktop / TV — Zero Dead Space */}
      <section className="grid grid-cols-1 items-start gap-6 md:grid-cols-12 lg:gap-10">
        <div className="min-w-0 md:col-span-7">
          <h1 className="font-display text-3xl leading-[1.06] font-extrabold tracking-tight sm:text-5xl xl:text-6xl">
            Science, math,
            <br />
            code and ideas,
            <br />
            made to click.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base lg:text-lg">
            Prerequisite maps, 20 live PhET simulations, direct video
            refreshers, and{" "}
            <strong className="text-[var(--ink-primary)]">Milo</strong>—the
            curious AI student you teach back until everything clicks. Free in
            your browser on any device.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/check"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--ink-primary)] px-6 py-3.5 font-display text-sm font-bold text-[var(--bg-canvas)] transition hover:opacity-90 sm:w-auto"
            >
              Check my understanding
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/labs"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-3.5 font-display text-sm font-bold text-[var(--ink-primary)] transition hover:border-[var(--ink-primary)] sm:w-auto"
            >
              See the 23 labs
            </Link>
          </div>

          {savedSession && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <History className="h-4 w-4 shrink-0 text-[#FF7A1A]" />
                <span className="truncate">
                  <span className="text-[var(--ink-muted)]">Resume: </span>
                  <strong className="font-semibold">
                    {savedSession.diagnosis.subject} ·{" "}
                    {savedSession.diagnosis.misconceptionTitle}
                  </strong>
                </span>
              </div>
              <Link
                href="/map"
                className="shrink-0 font-display text-xs font-bold text-[#FF7A1A] hover:underline"
              >
                Open map →
              </Link>
            </div>
          )}
        </div>

        {/* Right Hero Column: Interactive 4-Step Pipeline Board */}
        <aside className="min-w-0 rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 md:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
              The 4-Step Learning Loop
            </span>
            <span className="rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--ink-muted)]">
              Multi-Engine
            </span>
          </div>

          <div className="space-y-2.5">
            {PIPELINE_STEPS.map((step) => {
              const Icon = step.Icon;
              return (
                <Link
                  key={step.href}
                  href={step.href}
                  className="group flex items-start gap-3 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 transition hover:border-[var(--ink-primary)]"
                >
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[#181A2A] ${step.dot}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display text-sm font-extrabold leading-tight">
                        {step.title}
                      </p>
                      <span className="font-mono text-[10px] font-bold text-[var(--ink-muted)]">
                        {step.num}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-snug text-[var(--ink-muted)]">
                      {step.desc}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </aside>
      </section>

      {/* Folder-Tab Starter Maps: 1 col phone -> 2 col tablet -> 4 col laptop/TV */}
      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
              Instant Starters · Zero Typing
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight">
              <span
                className="marker-highlight"
                style={{ "--marker-color": "#2ECC71" } as React.CSSProperties}
              >
                Explore a Map
              </span>
            </h2>
          </div>
          <Link
            href="/check"
            className="font-display text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            Or paste any custom topic →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {DEMO_CASES.map((demo, idx) => {
            const theme = DEMO_CARD_THEMES[idx % DEMO_CARD_THEMES.length];
            return (
              <button
                key={demo.id}
                type="button"
                onClick={() => openDemo(idx)}
                className="group flex flex-col text-left transition-transform hover:-translate-y-0.5"
              >
                <div className="pl-3">
                  <span
                    className={`inline-block rounded-t-xl px-3.5 py-1 font-display text-xs font-extrabold ${theme.tabBg}`}
                  >
                    {theme.tag}
                  </span>
                </div>
                <div
                  className={`flex flex-1 flex-col justify-between rounded-2xl border-[3px] bg-[var(--bg-surface)] p-4 ${theme.border}`}
                >
                  <div>
                    <p className="font-display text-base font-extrabold leading-snug">
                      {demo.precomputed.misconceptionTitle}
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                      {demo.problem}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 font-display text-xs font-bold text-[var(--ink-primary)] group-hover:underline">
                    Open map + lab →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4 font-mono text-[11px] text-[var(--ink-muted)]">
        <span>Gemini Flash (DAGs) · Groq (Fast Milo) · 20 PhET HTML5 Sims · YouTube Refreshers</span>
        <Link
          href="/eval"
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#FFC119] bg-[var(--bg-surface)] px-3.5 py-1 font-display text-xs font-extrabold text-[var(--ink-primary)] transition hover:bg-[#FFC119] hover:text-[#181A2A]"
        >
          15-Case Judge Benchmark →
        </Link>
      </footer>
      </AppShell>
    </>
  );
}
