"use client";

import { useEffect, useState } from "react";

export function HeroWordmark() {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setCompact(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-3 font-display text-5xl leading-[0.95] font-extrabold tracking-tighter sm:text-6xl lg:text-7xl">
      <span className="inline-flex items-center transition-all duration-300">
        <span>feyn</span>
        <span
          className={`overflow-hidden transition-all duration-300 ${
            compact ? "max-w-0 opacity-0" : "max-w-[3.2em] opacity-100"
          }`}
        >
          map
        </span>
        <span className="relative inline-block">
          <span className="animate-feynmap-dot ml-1 inline-block h-3.5 w-3.5 rounded-full bg-[#FF7A1A] align-super sm:h-4 sm:w-4" />
        </span>
      </span>

      <span
        className={`inline-flex items-center overflow-hidden rounded-full border-[3px] border-[var(--ink-primary)] bg-[var(--bg-surface)] transition-all duration-300 ${
          compact ? "h-12 w-24 px-1.5" : "h-10 w-10 px-1 sm:h-12 sm:w-12"
        }`}
        aria-hidden="true"
      >
        <span className="h-full w-full rounded-full bg-gradient-to-tr from-[#2B3CF0] via-[#2ECC71] to-[#FF7A1A]" />
      </span>
    </div>
  );
}
