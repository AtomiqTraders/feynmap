"use client";

import { useEffect, useState } from "react";

export function SplashLoader({
  onDone,
}: {
  onDone?: () => void;
}) {
  const [progress, setProgress] = useState(12);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const start = performance.now();
    const duration = 900;
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.min(100, Math.round(12 + eased * 88)));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => {
          setVisible(false);
          onDone?.();
        }, 120);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  if (!visible) return null;

  return (
    <div
      aria-label="Loading FeynMap"
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#191D2E] px-6 py-10 text-[#F5F4F0]"
    >
      <div className="flex flex-col items-center gap-3 pt-6">
        <svg
          width="112"
          height="112"
          viewBox="0 0 120 120"
          fill="none"
          className="text-[#A7AEC9]"
        >
          <line x1="24" y1="18" x2="96" y2="18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <g className="origin-[60px_18px] animate-[spin_2.4s_ease-in-out_infinite_alternate]">
            <line x1="60" y1="18" x2="60" y2="78" stroke="currentColor" strokeWidth="2.5" />
            <circle cx="60" cy="84" r="11" fill="#4658FF" />
          </g>
        </svg>
        <p className="font-mono text-xs tracking-wide text-[#A7AEC9]">
          T = 2&pi;&radic;(L/g)
        </p>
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
