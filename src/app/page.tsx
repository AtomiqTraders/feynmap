"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Compass,
  GitBranch,
  History,
  MessageCircleHeart,
  PlayCircle,
  Sliders,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { DEMO_CASES } from "@/lib/demos";
import { loadSession, saveSession, StudySession } from "@/lib/session";

export default function HomePage() {
  const router = useRouter();
  const [savedSession, setSavedSession] = useState<StudySession | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("feynmap-active-session-v1");
      if (raw) {
        setSavedSession(loadSession());
      }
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
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
        {savedSession && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
            <div className="flex items-center gap-2.5">
              <History className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
              <span>
                <span className="text-[var(--ink-muted)]">Pick up where you left off: </span>
                <strong className="font-semibold">
                  {savedSession.diagnosis.subject} · {savedSession.diagnosis.misconceptionTitle}
                </strong>
              </span>
            </div>
            <Link
              href="/map"
              className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--cta-pop)] hover:underline"
            >
              Resume Map
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        <section className="mx-auto max-w-2xl text-center">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1 font-mono text-xs text-[var(--ink-muted)]">
            Prerequisite Maps · Break-It Visual Labs · Video Refreshers · Milo
          </p>

          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Stop grading answers.
            <br />
            Untangle the idea behind them.
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[var(--ink-muted)]">
            Paste any tricky question—from Calculus to Forex or Code. FeynMap
            maps the single missing stepping stone underneath, surfaces targeted
            video refreshers and visual labs, and lets you lock it in by
            teaching <span className="font-medium text-[var(--ink-primary)]">Milo</span>.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/check"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--cta-pop)] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--cta-pop-hover)] sm:w-auto"
            >
              Check My Understanding
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => openDemo(1)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3.5 text-sm font-medium text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)] sm:w-auto"
            >
              <Sliders className="h-4 w-4 text-[var(--ink-muted)]" />
              Try Interactive Physics Lab
            </button>
          </div>
        </section>

        <section className="mt-14 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <Compass className="mb-3 h-5 w-5 text-[var(--ink-muted)]" />
            <h2 className="font-display text-sm font-bold">
              1. Paste any rough attempt
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
              Works on any subject—math, physics, coding, finance, or science.
              No scary grades.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <GitBranch className="mb-3 h-5 w-5 text-[var(--ink-muted)]" />
            <h2 className="font-display text-sm font-bold">
              2. Map + video refreshers
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
              See what is already clicking first, plus direct YouTube lessons
              for the exact missing node.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <Sliders className="mb-3 h-5 w-5 text-[var(--ink-muted)]" />
            <h2 className="font-display text-sm font-bold">
              3. Break-It visual labs
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
              Toggle broken assumptions in live physics and call-stack
              simulations until reality clicks.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <MessageCircleHeart className="mb-3 h-5 w-5 text-[var(--ink-muted)]" />
            <h2 className="font-display text-sm font-bold">
              4. Teach Milo to verify
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
              Explain it in plain words and watch Milo try a brand-new check
              using strictly what you taught.
            </p>
          </div>
        </section>

        <section className="mt-14">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                Instant Starters · Zero Typing Needed
              </p>
              <h2 className="mt-1 font-display text-xl font-bold">
                Explore a live misconception map
              </h2>
            </div>
            <Link
              href="/check"
              className="font-mono text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              Or enter your own topic →
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {DEMO_CASES.map((demo, idx) => {
              const hasSandbox = demo.precomputed.nodes.some((n) => n.sandboxType);
              return (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => openDemo(idx)}
                  className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-left transition hover:border-[var(--ink-muted)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--ink-muted)]">
                        {demo.badge}
                      </span>
                      {hasSandbox && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[var(--cta-pop-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--cta-pop)]">
                          <Sliders className="h-2.5 w-2.5" />
                          Visual Lab
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink-muted)]">
                        <PlayCircle className="h-2.5 w-2.5" />
                        Videos
                      </span>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[var(--ink-muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--cta-pop)]" />
                  </div>
                  <p className="mt-3 font-display text-base font-semibold">
                    {demo.precomputed.misconceptionTitle}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {demo.problem}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
