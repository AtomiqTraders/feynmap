"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, History } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DEMO_CASES } from "@/lib/demos";
import { loadSession, saveSession, StudySession } from "@/lib/session";

const DEMO_CARD_THEMES = [
  { tabBg: "bg-[#2B3CF0] text-white", border: "border-[#2B3CF0] dark:border-[#5C6CFF]", tag: "Calculus" },
  { tabBg: "bg-[#FF7A1A] text-[#181A2A]", border: "border-[#FF7A1A]", tag: "Physics" },
  { tabBg: "bg-[#2ECC71] text-[#181A2A]", border: "border-[#2ECC71]", tag: "CS · Code" },
  { tabBg: "bg-[#FFC119] text-[#181A2A]", border: "border-[#FFC119]", tag: "Probability" },
];

export default function HomePage() {
  const router = useRouter();
  const [savedSession, setSavedSession] = useState<StudySession | null>(null);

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
    <AppShell subtitle="Home" accent="ink" graphPaper>
      {/* Oversized Baseline Wordmark Banner */}
      <div className="mb-6 border-b-[2.5px] border-[var(--ink-primary)] pb-2">
        <div className="font-display text-5xl leading-none font-extrabold tracking-tighter sm:text-7xl">
          feyn<span className="relative inline-block">map<span className="ml-1 inline-block h-3.5 w-3.5 rounded-full bg-[#FF7A1A] align-super sm:h-5 sm:w-5" /></span>
        </div>
      </div>

      {/* NEW Highlight Pill */}
      <Link
        href="/labs"
        className="mb-7 inline-flex max-w-full items-center gap-2.5 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1.5 pr-4 pl-1.5 text-xs font-semibold shadow-xs transition hover:border-[var(--ink-primary)]"
      >
        <span className="rounded-full bg-[#FF7A1A] px-2.5 py-0.5 font-display text-[11px] font-extrabold text-[#181A2A]">
          NEW
        </span>
        <span className="truncate">23 Interactive Labs · PhET + Break-It →</span>
      </Link>

      {/* Big Punchy Hero */}
      <section className="max-w-2xl">
        <h1 className="font-display text-4xl leading-[1.06] font-extrabold tracking-tight sm:text-6xl">
          Science, math,
          <br />
          code and ideas,
          <br />
          made to click.
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
          Prerequisite maps, live PhET simulations, video refreshers, and{" "}
          <strong className="text-[var(--ink-primary)]">Milo</strong>—the
          curious AI student you teach back until everything clicks. Free in
          your browser.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/check"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--ink-primary)] px-7 py-3.5 font-display text-sm font-bold text-[var(--bg-canvas)] transition hover:opacity-90"
          >
            Check my understanding
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href="/labs"
            className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-7 py-3.5 font-display text-sm font-bold text-[var(--ink-primary)] transition hover:border-[var(--ink-primary)]"
          >
            See the 23 labs
          </Link>
        </div>
      </section>

      {/* Resume Previous Session Banner */}
      {savedSession && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
          <div className="flex min-w-0 items-center gap-2">
            <History className="h-4 w-4 shrink-0 text-[#FF7A1A]" />
            <span className="truncate">
              <span className="text-[var(--ink-muted)]">Pick up: </span>
              <strong className="font-semibold">
                {savedSession.diagnosis.subject} · {savedSession.diagnosis.misconceptionTitle}
              </strong>
            </span>
          </div>
          <Link
            href="/map"
            className="shrink-0 font-display text-xs font-bold text-[#FF7A1A] hover:underline"
          >
            Resume map →
          </Link>
        </div>
      )}

      {/* Folder-Tab Starter Misconceptions */}
      <section className="mt-11">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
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
            Or paste any topic →
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {DEMO_CASES.map((demo, idx) => {
            const theme = DEMO_CARD_THEMES[idx % DEMO_CARD_THEMES.length];
            return (
              <button
                key={demo.id}
                type="button"
                onClick={() => openDemo(idx)}
                className="group text-left transition-transform hover:-translate-y-0.5"
              >
                <div className="pl-3">
                  <span
                    className={`inline-block rounded-t-xl px-3.5 py-1 font-display text-xs font-extrabold ${theme.tabBg}`}
                  >
                    {theme.tag}
                  </span>
                </div>
                <div
                  className={`rounded-2xl border-[3px] bg-[var(--bg-surface)] p-4 sm:p-5 ${theme.border}`}
                >
                  <p className="font-display text-base font-extrabold leading-snug">
                    {demo.precomputed.misconceptionTitle}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {demo.problem}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 font-display text-xs font-bold text-[var(--ink-primary)] group-hover:underline">
                    Open map + lab →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <footer className="mt-10 border-t border-[var(--border-subtle)] pt-5 text-center font-mono text-[11px] text-[var(--ink-muted)]">
        Gemini DAGs · Groq Fast Milo · 20 PhET HTML5 Sims · Live YouTube Refreshers
      </footer>
    </AppShell>
  );
}
