"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Pause, Play, RotateCcw, Sliders } from "lucide-react";
import { SandboxType } from "@/lib/types";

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
      const x = 36 + 144 * time;
      const y = 166 - 116 * (2 * time - time * time);
      return { x, y };
    }
    const dt = time - 1.0;
    const x = horizontalStopsAtApex ? 180 : 180 + 144 * dt;
    const y = gravityStopsAtApex ? 50 : 50 + 116 * (dt * dt);
    return { x, y };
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

  const outcomeMessage = isRepaired
    ? "Real physics restored! Gravity keeps pulling at -9.8 m/s² right through the peak while horizontal velocity stays steady."
    : gravityStopsAtApex && horizontalStopsAtApex
    ? "Broken rule in action: if v = 0 and a = 0 at the peak, the ball literally freezes in mid-air forever."
    : gravityStopsAtApex
    ? "Broken rule in action: turning gravity off at the peak makes the ball glide horizontally into space!"
    : "Broken rule in action: killing horizontal speed at the peak makes the ball drop straight down like a rock.";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
            Interactive Break-It Lab · 2D Projectile
          </p>
          <h3 className="font-display text-base font-bold">
            Test what happens when your rule runs in the real world
          </h3>
        </div>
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
          <line
            x1="20"
            y1="166"
            x2="340"
            y2="166"
            stroke="var(--border-subtle)"
            strokeWidth="2"
          />
          <path
            d={realArc}
            fill="none"
            stroke="var(--ink-muted)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            opacity="0.45"
          />
          <path
            d={pathPoints}
            fill="none"
            stroke={isRepaired ? "var(--node-fixed)" : "var(--cta-pop)"}
            strokeWidth="2.5"
          />

          <circle cx="180" cy="50" r="3" fill="var(--ink-muted)" opacity="0.5" />
          <text
            x="180"
            y="38"
            textAnchor="middle"
            fontSize="9"
            fill="var(--ink-muted)"
            className="font-mono"
          >
            Apex (t = 1.0s)
          </text>

          {vx > 0 && (
            <line
              x1={pos.x}
              y1={pos.y}
              x2={pos.x + 28}
              y2={pos.y}
              stroke="var(--node-fixed)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}

          {ay !== 0 && (
            <line
              x1={pos.x}
              y1={pos.y}
              x2={pos.x}
              y2={pos.y + 28}
              stroke="var(--cta-pop)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}

          <circle
            cx={pos.x}
            cy={pos.y}
            r="7"
            fill="var(--ink-primary)"
            stroke="var(--bg-surface)"
            strokeWidth="2"
          />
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
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          aria-label={playing ? "Pause simulation" : "Play simulation"}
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
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          aria-label="Reset to apex"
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
            Rule 1 · Tap to toggle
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
            Rule 2 · Tap to toggle
          </span>
          <strong className="mt-0.5 block">
            {horizontalStopsAtApex
              ? "Broken: Horizontal speed = 0 at peak"
              : "Fixed: Horizontal speed stays 10 m/s"}
          </strong>
        </button>
      </div>

      <p className="rounded-xl bg-[var(--bg-subtle)]/75 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--ink-muted)]">
        {outcomeMessage}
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
          detail: "Hits base case (n <= 0) → returns 0 cleanly",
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
      detail: "RangeError: Maximum call stack size exceeded!",
      danger: true,
    });
    return { frames, overflow: true, result: null };
  })();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
            Interactive Break-It Lab · Call Stack Debugger
          </p>
          <h3 className="font-display text-base font-bold">
            Watch why strict equality skips the edge case
          </h3>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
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
            : "Bug Hidden on This Input"}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[11px] text-[var(--ink-muted)]">Test input:</span>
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
          ? "Notice what happened: at n = 0, (n === 1) is false, so it steps to -1, -2, -3 forever! Tap the red base-case button above to patch the boundary."
          : useFixedBaseCase
          ? `Clean termination! sumTo(${inputN}) returns ${trace.result} without ever skipping past the stop condition.`
          : `Tricky: n = ${inputN} happens to work, hiding the bug. Switch test input to n = 0 to watch it crash!`}
      </p>
    </div>
  );
}

export function FaultLineSandbox({ type }: { type?: SandboxType }) {
  if (!type) return null;

  return (
    <section className="mb-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <div className="mb-3 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--cta-pop)]">
        <Sliders className="h-3.5 w-3.5" />
        Step A · Play With The Visual Model Before Teaching Milo
      </div>
      {type === "projectile" ? <ProjectileLab /> : <RecursionLab />}
    </section>
  );
}
