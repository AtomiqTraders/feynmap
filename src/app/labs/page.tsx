"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, GitBranch, Sliders } from "lucide-react";
import {
  FaultLineSandbox,
  LAB_META,
  LabId,
} from "@/components/FaultLineSandbox";
import { Navbar } from "@/components/Navbar";
import { DEMO_CASES } from "@/lib/demos";
import { loadSession, saveSession } from "@/lib/session";

const VALID_LABS: LabId[] = ["projectile", "recursion", "chain-rule", "bayes"];

function LabsInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramLab = searchParams.get("lab") as LabId | null;

  const [activeLab, setActiveLab] = useState<LabId>("projectile");
  const [customTopicLabel, setCustomTopicLabel] = useState<string | null>(null);

  useEffect(() => {
    if (paramLab && VALID_LABS.includes(paramLab)) {
      setActiveLab(paramLab);
      return;
    }
    const session = loadSession();
    const matchNode = session.diagnosis.nodes.find((n) => n.sandboxType);
    if (matchNode?.sandboxType && VALID_LABS.includes(matchNode.sandboxType)) {
      setActiveLab(matchNode.sandboxType);
      setCustomTopicLabel(null);
    } else {
      setCustomTopicLabel(session.diagnosis.misconceptionTitle);
    }
  }, [paramLab]);

  const currentMeta = LAB_META.find((l) => l.id === activeLab) ?? LAB_META[0];

  const openLinkedTeach = () => {
    const demo = DEMO_CASES[currentMeta.demoIndex];
    const current = loadSession();
    const alreadyOnThisDemo = current.diagnosis.nodes.some(
      (n) => n.id === currentMeta.nodeId
    );
    if (!alreadyOnThisDemo) {
      saveSession({
        problem: demo.problem,
        studentWork: demo.studentWork,
        diagnosis: demo.precomputed,
        repairedIds: [],
        updatedAt: Date.now(),
      });
    }
    router.push(`/teach?node=${encodeURIComponent(currentMeta.nodeId)}`);
  };

  return (
    <main className="mx-auto max-w-3xl overflow-x-hidden px-4 py-8 sm:py-10">
      <div className="mb-6">
        <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
          <Sliders className="h-3.5 w-3.5" />
          Step 3 of 4 · Break-It Visual Labs
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Break the rule to see why reality disagrees
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">
          Toggle broken assumptions on live interactive models. Once the visual
          clicks, jump straight to Milo to explain it in your own words.
        </p>
      </div>

      {customTopicLabel && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
          <span className="text-[var(--ink-muted)]">
            Active custom map: <strong className="text-[var(--ink-primary)]">{customTopicLabel}</strong>
          </span>
          <Link
            href="/teach"
            className="font-mono text-[11px] font-semibold text-[var(--cta-pop)] hover:underline"
          >
            Teach Milo your map →
          </Link>
        </div>
      )}

      <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {LAB_META.map((lab) => {
          const active = lab.id === activeLab;
          return (
            <button
              key={lab.id}
              type="button"
              onClick={() => setActiveLab(lab.id)}
              className={`rounded-xl border px-3 py-2.5 text-left transition ${
                active
                  ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--ink-muted)]"
              }`}
            >
              <span
                className={`block font-mono text-[10px] uppercase ${
                  active ? "opacity-80" : "text-[var(--ink-muted)]"
                }`}
              >
                {lab.badge}
              </span>
              <span className="mt-0.5 block font-display text-xs font-bold leading-snug">
                {lab.title}
              </span>
            </button>
          );
        })}
      </div>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <FaultLineSandbox type={activeLab} />
      </section>

      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/map"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs font-medium text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
        >
          <GitBranch className="h-3.5 w-3.5" />
          Back to Map
        </Link>

        <button
          type="button"
          onClick={openLinkedTeach}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--cta-pop)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--cta-pop-hover)]"
        >
          Got it! Now Teach Milo ({currentMeta.badge})
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </main>
  );
}

export default function LabsPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto max-w-3xl px-4 py-16 text-center font-mono text-xs text-[var(--ink-muted)]">
            Loading visual labs...
          </div>
        }
      >
        <LabsInner />
      </Suspense>
    </div>
  );
}
