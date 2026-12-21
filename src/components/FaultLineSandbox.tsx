"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Pause, Play, RotateCcw } from "lucide-react";
import { SandboxType } from "@/lib/types";

export type LabId = Exclude<SandboxType, null>;

export const LAB_META: {
  id: LabId;
  badge: string;
  title: string;
  subtitle: string;
  demoIndex: number;
  nodeId: string;
}[] = [
  {
    id: "projectile",
    badge: "Physics",
    title: "2D Projectile Apex",
    subtitle: "Does velocity or gravity actually hit zero at the peak?",
    demoIndex: 1,
    nodeId: "velocity-vs-accel",
  },
  {
    id: "recursion",
    badge: "CS",
    title: "Recursion Call Stack",
    subtitle: "Watch strict equality skip n = 0 and overflow memory.",
    demoIndex: 2,
    nodeId: "base-case-domain",
  },
  {
    id: "chain-rule",
    badge: "Calculus",
    title: "Chain Rule Rate Gears",
    subtitle: "See why ignoring the inner function speed breaks the slope.",
    demoIndex: 0,
    nodeId: "composite-structure",
  },
  {
    id: "bayes",
    badge: "Probability",
    title: "Bayes 1,000-Person Grid",
    subtitle: "Why a 90%-accurate test can still be a 91% false alarm.",
    demoIndex: 3,
    nodeId: "conditional-direction",
  },
];

function ProjectileLab() {
  const [t, setT] = useState(1.0);
  const [playing, setPlaying] = useState(false);
  const [gravityStopsAtApex, setGravityStopsAtApex] = useState(true);
  const [horizontalStopsAtApex, setHorizontalStopsAtApex] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setT((prev) => {
        const next = Number((prev + 0.04).toFixed(2));
        return next > 2.0 ? 0 : next;
      });
    }, 45);
    return () => window.clearInterval(id);
  }, [playing]);

  const isRepaired = !gravityStopsAtApex && !horizontalStopsAtApex;

  const getPos = (time: number) => {
    if (time <= 1.0) {
      return {
        x: 36 + 144 * time,
        y: 166 - 116 * (2 * time - time * time),
      };
    }
    const dt = time - 1.0;
    return {
      x: horizontalStopsAtApex ? 180 : 180 + 144 * dt,
      y: gravityStopsAtApex ? 50 : 50 + 116 * (dt * dt),
    };
  };

  const pos = getPos(t);
  const atOrPastApex = t >= 0.98;
  const vx = atOrPastApex && horizontalStopsAtApex ? 0 : 10;
  const vy =
    atOrPastApex && gravityStopsAtApex
      ? 0
      : Number((10 * (1 - t)).toFixed(1));
  const ay = atOrPastApex && gravityStopsAtApex ? 0 : -9.8;

  const pathPoints = Array.from({ length: 41 }, (_, i) => {
    const p = getPos(i * 0.05);
    return `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(" ");

  const realArc = Array.from({ length: 41 }, (_, i) => {
    const time = i * 0.05;
    const x = 36 + 144 * time;
    const y = 166 - 116 * (2 * time - time * time);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  const outcome = isRepaired
    ? "Real physics restored! Gravity pulls at -9.8 m/s² straight through the peak while horizontal speed stays 10 m/s."
    : gravityStopsAtApex && horizontalStopsAtApex
    ? "Broken rule: if v = 0 and a = 0 at the peak, the ball literally freezes in mid-air forever."
    : gravityStopsAtApex
    ? "Broken rule: turning gravity off at the peak makes the ball glide straight into space!"
    : "Broken rule: killing horizontal speed at the peak drops the ball straight down like a rock.";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold">
          Test your apex assumptions in flight
        </h2>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
            isRepaired
              ? "bg-[var(--node-fixed-soft)] text-[var(--node-fixed)]"
              : "bg-[var(--node-root-soft)] text-[var(--node-root)]"
          }`}
        >
          {isRepaired ? (
            <>
              <CheckCircle2 className="h-3 w-3" />
              Physics Repaired
            </>
          ) : (
            "Rule Broken"
          )}
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
        <svg viewBox="0 0 360 190" className="h-44 w-full">
          <line x1="20" y1="166" x2="340" y2="166" stroke="var(--border-subtle)" strokeWidth="2" />
          <path d={realArc} fill="none" stroke="var(--ink-muted)" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.45" />
          <path d={pathPoints} fill="none" stroke={isRepaired ? "var(--node-fixed)" : "var(--cta-pop)"} strokeWidth="2.5" />
          <circle cx="180" cy="50" r="3" fill="var(--ink-muted)" opacity="0.5" />
          <text x="180" y="38" textAnchor="middle" fontSize="9" fill="var(--ink-muted)" className="font-mono">
            Apex (t = 1.0s)
          </text>
          {vx > 0 && (
            <line x1={pos.x} y1={pos.y} x2={pos.x + 28} y2={pos.y} stroke="var(--node-fixed)" strokeWidth="2.5" strokeLinecap="round" />
          )}
          {ay !== 0 && (
            <line x1={pos.x} y1={pos.y} x2={pos.x} y2={pos.y + 28} stroke="var(--cta-pop)" strokeWidth="2.5" strokeLinecap="round" />
          )}
          <circle cx={pos.x} cy={pos.y} r="7" fill="var(--ink-primary)" stroke="var(--bg-surface)" strokeWidth="2" />
        </svg>

        <div className="mt-2 grid grid-cols-3 gap-2 text-center font-mono text-[11px]">
          <div className="rounded-lg bg-[var(--bg-surface)] px-2 py-1.5">
            <span className="block text-[9px] text-[var(--ink-muted)]">vx (horiz)</span>
            <strong className="text-[var(--node-fixed)]">{vx} m/s</strong>
          </div>
          <div className="rounded-lg bg-[var(--bg-surface)] px-2 py-1.5">
            <span className="block text-[9px] text-[var(--ink-muted)]">vy (vert)</span>
            <strong>{vy} m/s</strong>
          </div>
          <div className="rounded-lg bg-[var(--bg-surface)] px-2 py-1.5">
            <span className="block text-[9px] text-[var(--ink-muted)]">ay (gravity)</span>
            <strong className="text-[var(--cta-pop)]">{ay} m/s²</strong>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        </button>
        <input
          type="range"
          min={0}
          max={2}
          step={0.05}
          value={t}
          onChange={(e) => {
            setPlaying(false);
            setT(parseFloat(e.target.value));
          }}
          className="h-1.5 flex-1 accent-[var(--cta-pop)]"
        />
        <span className="w-14 text-right font-mono text-xs text-[var(--ink-muted)]">
          t = {t.toFixed(1)}s
        </span>
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            setT(1.0);
          }}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-muted)]"
          aria-label="Reset"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            setGravityStopsAtApex((v) => !v);
            setT(1.5);
          }}
          className={`rounded-xl border px-3 py-2.5 text-left text-xs transition ${
            gravityStopsAtApex
              ? "border-[var(--node-root)]/60 bg-[var(--node-root-soft)]"
              : "border-[var(--node-fixed)]/50 bg-[var(--node-fixed-soft)]"
          }`}
        >
          <span className="block font-mono text-[10px] uppercase text-[var(--ink-muted)]">
            Rule 1 · Tap to fix
          </span>
          <strong className="mt-0.5 block">
            {gravityStopsAtApex
              ? "Broken: Acceleration = 0 at peak"
              : "Fixed: Gravity stays -9.8 m/s²"}
          </strong>
        </button>

        <button
          type="button"
          onClick={() => {
            setHorizontalStopsAtApex((v) => !v);
            setT(1.5);
          }}
          className={`rounded-xl border px-3 py-2.5 text-left text-xs transition ${
            horizontalStopsAtApex
              ? "border-[var(--node-root)]/60 bg-[var(--node-root-soft)]"
              : "border-[var(--node-fixed)]/50 bg-[var(--node-fixed-soft)]"
          }`}
        >
          <span className="block font-mono text-[10px] uppercase text-[var(--ink-muted)]">
            Rule 2 · Tap to fix
          </span>
          <strong className="mt-0.5 block">
            {horizontalStopsAtApex
              ? "Broken: Horizontal speed = 0 at peak"
              : "Fixed: Horizontal speed stays 10 m/s"}
          </strong>
        </button>
      </div>

      <p className="rounded-xl bg-[var(--bg-subtle)]/75 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--ink-muted)]">
        {outcome}
      </p>
    </div>
  );
}

function RecursionLab() {
  const [inputN, setInputN] = useState(0);
  const [useFixedBaseCase, setUseFixedBaseCase] = useState(false);

  const trace = (() => {
    const frames: { call: string; detail: string; danger?: boolean; done?: boolean }[] = [];
    let cur = inputN;
    for (let step = 0; step < 6; step++) {
      if (useFixedBaseCase && cur <= 0) {
        frames.push({
          call: `sumTo(${cur})`,
          detail: "Hits base case (n <= 0) → returns 0",
          done: true,
        });
        return { frames, overflow: false, result: (inputN * (inputN + 1)) / 2 };
      }
      if (!useFixedBaseCase && cur === 1) {
        frames.push({
          call: `sumTo(${cur})`,
          detail: "Hits base case (n === 1) → returns 1",
          done: true,
        });
        return { frames, overflow: false, result: (inputN * (inputN + 1)) / 2 };
      }
      frames.push({
        call: `sumTo(${cur})`,
        detail: `Pushes frame → calls sumTo(${cur - 1})`,
        danger: cur <= 0,
      });
      cur -= 1;
    }
    frames.push({
      call: `sumTo(${cur}) ...`,
      detail: "RangeError: Maximum call stack exceeded!",
      danger: true,
    });
    return { frames, overflow: true, result: null };
  })();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold">
          Step through the live call stack
        </h2>
        <span
          className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
            !trace.overflow && useFixedBaseCase
              ? "bg-[var(--node-fixed-soft)] text-[var(--node-fixed)]"
              : trace.overflow
              ? "bg-[var(--node-root-soft)] text-[var(--node-root)]"
              : "bg-[var(--node-shaky-soft)] text-[var(--node-shaky)]"
          }`}
        >
          {trace.overflow
            ? "Stack Overflow"
            : useFixedBaseCase
            ? "Boundary Safe"
            : "Bug Hidden"}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[11px] text-[var(--ink-muted)]">Input:</span>
          {[3, 1, 0].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setInputN(val)}
              className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition ${
                inputN === val
                  ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-muted)]"
              }`}
            >
              n = {val}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setUseFixedBaseCase((v) => !v)}
          className={`rounded-lg border px-3 py-1.5 font-mono text-[11px] font-semibold transition ${
            useFixedBaseCase
              ? "border-[var(--node-fixed)]/50 bg-[var(--node-fixed-soft)] text-[var(--node-fixed)]"
              : "border-[var(--node-root)]/50 bg-[var(--node-root-soft)] text-[var(--node-root)]"
          }`}
        >
          {useFixedBaseCase
            ? "Patched: if (n <= 0) return 0"
            : "Buggy: if (n === 1) return 1"}
        </button>
      </div>

      <div className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-xs">
        {trace.frames.map((frame, i) => (
          <div
            key={i}
            className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 ${
              frame.danger
                ? "border-[var(--node-root)]/40 bg-[var(--node-root-soft)] text-[var(--node-root)]"
                : frame.done
                ? "border-[var(--node-fixed)]/40 bg-[var(--node-fixed-soft)] text-[var(--node-fixed)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            }`}
          >
            <span className="font-semibold">{frame.call}</span>
            <span className="text-[11px] opacity-90">{frame.detail}</span>
          </div>
        ))}
      </div>

      <p className="rounded-xl bg-[var(--bg-subtle)]/75 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--ink-muted)]">
        {trace.overflow
          ? "At n = 0, (n === 1) is false—so it steps to -1, -2, -3 forever! Tap the buggy base-case button above to patch it."
          : useFixedBaseCase
          ? `Clean termination! sumTo(${inputN}) unwinds safely and returns ${trace.result}.`
          : `Notice how n = ${inputN} hides the bug. Switch Input to n = 0 to watch it crash!`}
      </p>
    </div>
  );
}

function ChainRuleLab() {
  const [innerSpeed, setInnerSpeed] = useState(4);
  const [outerSensitivity, setOuterSensitivity] = useState(3);
  const [dropInnerRate, setDropInnerRate] = useState(true);

  const trueTotalRate = innerSpeed * outerSensitivity;
  const predictedRate = dropInnerRate ? outerSensitivity : trueTotalRate;
  const maxBar = 25;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold">
          Feel how nested rates multiply like linked gears
        </h2>
        <span
          className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
            dropInnerRate
              ? "bg-[var(--node-root-soft)] text-[var(--node-root)]"
              : "bg-[var(--node-fixed-soft)] text-[var(--node-fixed)]"
          }`}
        >
          {dropInnerRate ? "Inner Rate Dropped" : "Chained Rates Match"}
        </span>
      </div>

      <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
        <p className="font-mono text-[11px] text-[var(--ink-muted)]">
          Nudge x by +1 → inner u = {innerSpeed}x jumps by +{innerSpeed} → outer y jumps by {outerSensitivity} × {innerSpeed} ={" "}
          <strong className="text-[var(--ink-primary)]">+{trueTotalRate}</strong>
        </p>

        <div className="space-y-2.5">
          <div>
            <div className="mb-1 flex justify-between font-mono text-[11px]">
              <span>True dy/dx (f&apos;(u) · g&apos;(x))</span>
              <strong className="text-[var(--node-fixed)]">{trueTotalRate}×</strong>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--node-fixed)] transition-all"
                style={{ width: `${Math.min(100, (trueTotalRate / maxBar) * 100)}%` }}
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex justify-between font-mono text-[11px]">
              <span>Your active rule prediction</span>
              <strong className={dropInnerRate ? "text-[var(--node-root)]" : "text-[var(--node-fixed)]"}>
                {predictedRate}×
              </strong>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                className={`h-full rounded-full transition-all ${
                  dropInnerRate ? "bg-[var(--cta-pop)]" : "bg-[var(--node-fixed)]"
                }`}
                style={{ width: `${Math.min(100, (predictedRate / maxBar) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
          <div className="mb-1 flex justify-between font-mono">
            <span>Inner speed g&apos;(x)</span>
            <strong>{innerSpeed}×</strong>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            value={innerSpeed}
            onChange={(e) => setInnerSpeed(Number(e.target.value))}
            className="w-full accent-[var(--cta-pop)]"
          />
        </label>

        <label className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
          <div className="mb-1 flex justify-between font-mono">
            <span>Outer sensitivity f&apos;(u)</span>
            <strong>{outerSensitivity}×</strong>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            value={outerSensitivity}
            onChange={(e) => setOuterSensitivity(Number(e.target.value))}
            className="w-full accent-[var(--cta-pop)]"
          />
        </label>
      </div>

      <button
        type="button"
        onClick={() => setDropInnerRate((v) => !v)}
        className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
          dropInnerRate
            ? "border-[var(--node-root)]/60 bg-[var(--node-root-soft)] text-[var(--node-root)]"
            : "border-[var(--node-fixed)]/50 bg-[var(--node-fixed-soft)] text-[var(--node-fixed)]"
        }`}
      >
        {dropInnerRate
          ? "Broken rule active: Differentiating outer layer only (tap to multiply inner rate)"
          : "Fixed rule active: Multiplying outer sensitivity × inner speed"}
      </button>

      <p className="rounded-xl bg-[var(--bg-subtle)]/75 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--ink-muted)]">
        {dropInnerRate
          ? `Off by ${innerSpeed}×! Because the inside function moves ${innerSpeed} times faster than x, ignoring g'(x) shrinks the true slope.`
          : `Exact match! Each +1 step in x scales by ${innerSpeed} inside, then by ${outerSensitivity} outside, giving ${trueTotalRate}× total rate.`}
      </p>
    </div>
  );
}

function BayesLab() {
  const [prevalencePct, setPrevalencePct] = useState(1);
  const [ignoreBaseRate, setIgnoreBaseRate] = useState(true);

  const totalPeople = 1000;
  const sick = Math.round((prevalencePct / 100) * totalPeople);
  const healthy = totalPeople - sick;
  const truePos = Math.round(sick * 0.9);
  const falsePos = Math.round(healthy * 0.1);
  const allPos = truePos + falsePos;
  const actualProb = allPos > 0 ? ((truePos / allPos) * 100).toFixed(1) : "0.0";

  // 100 visual dots (each dot = 10 people)
  const tpDots = Math.max(1, Math.round(truePos / 10));
  const fpDots = Math.max(1, Math.round(falsePos / 10));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold">
          See 1,000 people instead of raw percentages
        </h2>
        <span
          className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
            ignoreBaseRate
              ? "bg-[var(--node-root-soft)] text-[var(--node-root)]"
              : "bg-[var(--node-fixed-soft)] text-[var(--node-fixed)]"
          }`}
        >
          {ignoreBaseRate ? "Base Rate Ignored" : "True Posterior"}
        </span>
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[var(--ink-muted)]">
          <span>Each dot ≈ 10 people (90% accurate test)</span>
          <span>
            <strong className="text-[var(--node-fixed)]">{truePos} true+</strong> vs{" "}
            <strong className="text-[var(--cta-pop)]">{falsePos} false+</strong>
          </span>
        </div>

        <div className="grid grid-cols-10 gap-1.5">
          {Array.from({ length: 100 }, (_, idx) => {
            const color =
              idx < tpDots
                ? "bg-[var(--node-fixed)]"
                : idx < tpDots + fpDots
                ? "bg-[var(--cta-pop)]"
                : "bg-[var(--border-subtle)]";
            return <span key={idx} className={`h-2.5 rounded-sm ${color}`} />;
          })}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 text-center font-mono text-xs">
          <div className="rounded-lg bg-[var(--bg-surface)] p-2">
            <span className="block text-[10px] text-[var(--ink-muted)]">
              {ignoreBaseRate ? "Naive Guess" : "True P(Sick | +)"}
            </span>
            <strong className={ignoreBaseRate ? "text-[var(--node-root)]" : "text-[var(--node-fixed)]"}>
              {ignoreBaseRate ? "90.0%" : `${actualProb}%`}
            </strong>
          </div>
          <div className="rounded-lg bg-[var(--bg-surface)] p-2">
            <span className="block text-[10px] text-[var(--ink-muted)]">Positive Pool</span>
            <strong>
              {truePos} / {allPos}
            </strong>
          </div>
        </div>
      </div>

      <label className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
        <div className="mb-1 flex justify-between font-mono">
          <span>How common is the condition?</span>
          <strong>{prevalencePct}% ({sick} of 1,000)</strong>
        </div>
        <input
          type="range"
          min={1}
          max={30}
          value={prevalencePct}
          onChange={(e) => setPrevalencePct(Number(e.target.value))}
          className="w-full accent-[var(--cta-pop)]"
        />
      </label>

      <button
        type="button"
        onClick={() => setIgnoreBaseRate((v) => !v)}
        className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
          ignoreBaseRate
            ? "border-[var(--node-root)]/60 bg-[var(--node-root-soft)] text-[var(--node-root)]"
            : "border-[var(--node-fixed)]/50 bg-[var(--node-fixed-soft)] text-[var(--node-fixed)]"
        }`}
      >
        {ignoreBaseRate
          ? "Broken rule: Assuming 90% test accuracy = 90% chance sick (tap to count false alarms)"
          : `Fixed rule: Counting ${truePos} true positives out of ${allPos} total positives (${actualProb}%)`}
      </button>

      <p className="rounded-xl bg-[var(--bg-subtle)]/75 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--ink-muted)]">
        Notice the orange false-alarm dots swamp the green dots when the condition is rare—even with a 90%-accurate test!
      </p>
    </div>
  );
}

export function FaultLineSandbox({ type }: { type?: SandboxType }) {
  if (!type) return null;
  if (type === "projectile") return <ProjectileLab />;
  if (type === "recursion") return <RecursionLab />;
  if (type === "chain-rule") return <ChainRuleLab />;
  if (type === "bayes") return <BayesLab />;
  return null;
}
