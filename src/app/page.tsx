"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Compass, GitBranch, MessageCircleHeart } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { DEMO_CASES } from "@/lib/demos";
import { saveSession } from "@/lib/session";

export default function HomePage() {
  const router = useRouter();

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

      <main className="mx-auto max-w-5xl px-4 py-14 sm:py-20">
        <section className="mx-auto max-w-2xl text-center">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1 font-mono text-xs text-[var(--ink-muted)]">
            Calm Conceptual Debugger · Built for Real Understanding
          </p>

          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Stop grading answers.
            <br />
            Untangle the idea behind them.
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[var(--ink-muted)]">
            When something feels stuck, it is rarely because you are bad at the
            subject—it is usually one missing stepping stone underneath. FeynMap
            maps that hidden gap, then lets you solidify it by teaching{" "}
            <span className="font-medium text-[var(--ink-primary)]">Milo</span>.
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
              onClick={() => openDemo(0)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3.5 text-sm font-medium text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)] sm:w-auto"
            >
              Explore an Interactive Map
            </button>
          </div>
        </section>

        <section className="mt-16 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <Compass className="mb-3 h-5 w-5 text-[var(--ink-muted)]" />
            <h2 className="font-display text-base font-semibold">
              1. Share a rough attempt
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">
              No red marks or scores. Just paste a tricky question and how you
              thought through it.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <GitBranch className="mb-3 h-5 w-5 text-[var(--ink-muted)]" />
            <h2 className="font-display text-base font-semibold">
              2. See the prerequisite map
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">
              See what is already clicking first, then pinpoint the single root
              idea worth unpacking.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <MessageCircleHeart className="mb-3 h-5 w-5 text-[var(--ink-muted)]" />
            <h2 className="font-display text-base font-semibold">
              3. Explain it to Milo
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">
              Teach a curious AI novice in plain words and watch Milo test your
              explanation on a fresh check.
            </p>
          </div>
        </section>

        <section className="mt-16">
          <div className="mb-5 flex items-end justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                Instant Starters · No Typing Needed
              </p>
              <h2 className="mt-1 font-display text-xl font-bold">
                Try tracing a real misconception
              </h2>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {DEMO_CASES.map((demo, idx) => (
              <button
                key={demo.id}
                type="button"
                onClick={() => openDemo(idx)}
                className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-left transition hover:border-[var(--ink-muted)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--ink-muted)]">
                    {demo.badge}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[var(--ink-muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--cta-pop)]" />
                </div>
                <p className="mt-3 font-display text-base font-semibold">
                  {demo.precomputed.misconceptionTitle}
                </p>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                  {demo.problem}
                </p>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
