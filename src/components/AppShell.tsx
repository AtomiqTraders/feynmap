"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";

type AccentKey = "ink" | "orange" | "green" | "blue" | "purple" | "yellow";

const FRAME_STYLES: Record<AccentKey, string> = {
  ink: "border-[#181A2A] dark:border-[#F5F4F0]",
  orange: "border-[#FF7A1A]",
  green: "border-[#2ECC71]",
  blue: "border-[#2B3CF0] dark:border-[#5C6CFF]",
  purple: "border-[#B98EFF]",
  yellow: "border-[#FFC119]",
};

const DOCK_ITEMS = [
  {
    href: "/labs",
    top: "23",
    label: "Labs",
    bg: "bg-[#FF7A1A]",
    text: "text-[#181A2A]",
  },
  {
    href: "/map",
    top: "Map",
    label: "Graph",
    bg: "bg-[#2ECC71]",
    text: "text-[#181A2A]",
  },
  {
    href: "/check",
    top: "+",
    label: "Check",
    bg: "bg-[#2B3CF0]",
    text: "text-white",
  },
  {
    href: "/teach",
    top: "AI",
    label: "Milo",
    bg: "bg-[#B98EFF]",
    text: "text-[#181A2A]",
  },
  {
    href: "/builder",
    top: "Hi",
    label: "Builder",
    bg: "bg-[#FFC119]",
    text: "text-[#181A2A]",
  },
];

export function AppShell({
  subtitle,
  accent = "ink",
  graphPaper = false,
  children,
}: {
  subtitle: string;
  accent?: AccentKey;
  graphPaper?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const mountedRef = useRef(false);
  const [pulseKey, setPulseKey] = useState(0);
  const [tabPulse, setTabPulse] = useState(false);

  const triggerLogoAnim = () => {
    setPulseKey((k) => k + 1);
    setTabPulse(true);
  };

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    triggerLogoAnim();
    const timer = window.setTimeout(() => setTabPulse(false), 540);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors">
      {tabPulse && (
        <div
          key={pulseKey}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-canvas)]/35"
        >
          <div className="animate-feynmap-pop flex items-center gap-3 rounded-full border-[3px] border-[#FF7A1A] bg-[var(--bg-surface)] px-6 py-3 shadow-xl">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
              <path
                d="M9 22L16 15.5L23 10"
                stroke="#585D73"
                strokeWidth="2.6"
                strokeLinecap="round"
                className="animate-feynmap-draw"
              />
              <circle cx="9" cy="22" r="4" fill="#FF7A1A" />
              <circle cx="16" cy="15.5" r="3.4" fill="#2B3CF0" />
              <circle cx="23" cy="10" r="3.6" fill="#2ECC71" />
            </svg>
            <span className="font-display text-base font-extrabold tracking-tight">feynmap</span>
          </div>
        </div>
      )}
      {/* Fluid Header: Phone -> Tablet -> Laptop -> TV */}
      <header className="mx-auto flex w-full max-w-[1520px] items-center justify-between gap-3 px-4 pt-3 pb-2.5 sm:px-6 lg:px-8">
        <Link href="/" className="group flex shrink-0 items-center gap-2 whitespace-nowrap leading-none">
          <span className="font-display text-xl font-extrabold tracking-tight sm:text-3xl">
            feyn
            <span className="relative inline-block">
              map
              <span className="ml-0.5 inline-block h-2 w-2 rounded-full bg-[#FF7A1A] align-super" />
            </span>
          </span>
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--ink-muted)] group-hover:text-[var(--ink-primary)] sm:px-2.5 sm:text-[11px]">
            {subtitle}
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          {pathname !== "/" && (
            <Link
              href="/"
              className="hidden rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-display text-xs font-bold transition hover:border-[var(--ink-primary)] sm:inline-flex"
            >
              Home
            </Link>
          )}
          <ThemeToggle />
        </div>
      </header>

      {/* Fluid Framed Canvas */}
      <div className="mx-auto w-full max-w-[1520px] px-3 pb-24 sm:px-6 sm:pb-24 lg:px-8">
        <main
          className={`min-h-[calc(100dvh-152px)] overflow-x-clip rounded-[24px] border-[3.5px] bg-[var(--bg-canvas)] p-4 sm:rounded-[28px] sm:p-6 lg:p-8 xl:p-10 ${
            FRAME_STYLES[accent]
          } ${graphPaper ? "bg-graph-paper" : ""}`}
        >
          {children}
        </main>
      </div>

      {/* Fixed 5-Color Bottom Dock (Full-width mobile, sleek centered bar on large monitors) */}
      <nav
        aria-label="Primary navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 px-2 pt-1.5 pb-2 backdrop-blur sm:px-6"
      >
        <div className="mx-auto grid w-full max-w-3xl grid-cols-5 gap-1.5 sm:gap-2.5 lg:max-w-4xl">
          {DOCK_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => { if (pathname !== item.href) triggerLogoAnim(); }}
                className={`relative flex flex-col items-center justify-center rounded-2xl px-1 py-1.5 transition-transform active:scale-95 sm:flex-row sm:gap-2 sm:py-2.5 ${
                  item.bg
                } ${item.text} ${
                  active
                    ? "-translate-y-1 shadow-md ring-2 ring-black/20 dark:ring-white/30"
                    : "opacity-92 hover:opacity-100"
                }`}
              >
                {active && (
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                )}
                <span className="font-display text-sm leading-none font-extrabold sm:text-base">
                  {item.top}
                </span>
                <span className="mt-0.5 text-[10px] leading-none font-bold tracking-tight sm:mt-0 sm:text-xs">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
