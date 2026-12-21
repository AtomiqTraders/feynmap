"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const CODE_LINES = [
  'print("hello world")',
  "graph = trace_root(attempt)",
  "milo.teach_back(verify=True)",
];

export function SplashLoader({
  onDone,
}: {
  onDone?: () => void;
}) {
  const [progress, setProgress] = useState(6);
  const [visible, setVisible] = useState(true);
  const [typedChars, setTypedChars] = useState(0);
  const finishedRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const dismiss = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setVisible(false);
    onDoneRef.current?.();
  }, []);

  useEffect(() => {
    finishedRef.current = false;
    const start = performance.now();
    const duration = 2200;
    let raf = 0;
    let hideTimer = 0;

    const fallbackTimer = window.setTimeout(dismiss, duration + 600);

    const tick = (now: number) => {
      if (finishedRef.current) return;
      const t = Math.min(1, (now - start) / duration);
      const eased = t < 0.85 ? t / 0.85 : 1;
      const nextProgress = Math.min(100, Math.round(6 + eased * 94));
      setProgress(nextProgress);

      const activeLine =
        CODE_LINES[Math.min(CODE_LINES.length - 1, Math.floor(t * CODE_LINES.length))];
      const lineProgress = (t * CODE_LINES.length) % 1;
      setTypedChars(
        Math.max(1, Math.round(activeLine.length * Math.min(1, lineProgress * 1.2 + 0.15)))
      );

      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        hideTimer = window.setTimeout(dismiss, 240);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hideTimer);
      window.clearTimeout(fallbackTimer);
    };
  }, [dismiss]);

  if (!visible) return null;

  const lineIndex = Math.min(
    CODE_LINES.length - 1,
    Math.floor(((progress - 6) / 94) * CODE_LINES.length)
  );
  const currentLine = CODE_LINES[Math.max(0, lineIndex)];
  const visibleCode = currentLine.slice(0, typedChars);

  return (
    <div
      aria-label="Loading FeynMap"
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#191D2E] px-6 py-10 text-[#F5F4F0]"
    >
      <div className="flex w-full max-w-4xl items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-widest text-[#A7AEC9]">
          Boot Sequence
        </span>
        <button
          type="button"
          onClick={dismiss}
          className="rounded-full border border-[#353D5E] bg-[#22273D] px-3.5 py-1 font-mono text-xs font-bold text-[#F5F4F0] transition hover:border-[#FF7A1A] hover:text-[#FF7A1A]"
        >
          Skip →
        </button>
      </div>

      <div className="flex flex-col items-center gap-3">
        <svg
          width="136"
          height="118"
          viewBox="0 0 120 112"
          fill="none"
          className="text-[#A7AEC9]"
        >
          <line
            x1="20"
            y1="18"
            x2="100"
            y2="18"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M28 84 Q60 104 92 84"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="3 4"
            opacity="0.45"
            fill="none"
          />
          <g className="animate-feynmap-pendulum">
            <line x1="60" y1="18" x2="60" y2="76" stroke="currentColor" strokeWidth="2.5" />
            <circle cx="60" cy="84" r="11" fill="#4658FF" />
          </g>
        </svg>

        <p className="font-mono text-xs tracking-wide text-[#A7AEC9]">
          T = 2&pi;&radic;(L/g)
        </p>

        <div className="mt-1 flex min-w-[260px] items-center gap-2 rounded-xl border border-[#353D5E] bg-[#22273D] px-4 py-2.5 font-mono text-xs text-[#F5F4F0] shadow-sm">
          <span className="text-[#2ECC71]">&gt;_</span>
          <span className="flex-1">{visibleCode}</span>
          <span className="animate-feynmap-cursor inline-block h-3.5 w-1.5 bg-[#FF7A1A]" />
        </div>
      </div>

      <div className="flex w-full max-w-xs flex-col items-center gap-4">
        <div className="flex flex-col items-center leading-none">
          <span className="h-5 w-5 rounded-full bg-[#FF7A1A]" />
          <span className="mt-1 font-display text-5xl font-extrabold tracking-tight">
            i
          </span>
          <span className="mt-1 font-display text-4xl font-extrabold tracking-tight">
            feynmap
          </span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-[#2A304A]">
          <div
            className="h-full rounded-full bg-[#FF7A1A] transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="font-mono text-xs font-bold text-[#F5F4F0]">
          {progress}%
        </span>
      </div>

      <p className="font-mono text-[11px] text-[#A7AEC9]">
        ConstructEd 2026 · Multi-Engine Study Lab
      </p>
    </div>
  );
}
