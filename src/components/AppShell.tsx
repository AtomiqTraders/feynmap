"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";

type AccentKey = "ink" | "orange" | "green" | "blue" | "purple";

const FRAME_STYLES: Record<AccentKey, string> = {
  ink: "border-[#181A2A] dark:border-[#F5F4F0]",
  orange: "border-[#FF7A1A]",
  green: "border-[#2ECC71]",
  blue: "border-[#2B3CF0] dark:border-[#5C6CFF]",
  purple: "border-[#B98EFF]",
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
    href: "/",
    top: "Hi",
    label: "Home",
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

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors">
      {/* Top Minimal Wordmark Header */}
      <header className="mx-auto flex max-w-4xl items-center justify-between px-4 pt-4 pb-3">
        <Link href="/" className="group leading-none">
          <div className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            feyn<span className="relative inline-block">map<span className="ml-0.5 inline-block h-2 w-2 rounded-full bg-[#FF7A1A] align-super" /></span>
          </div>
          <span className="mt-0.5 block text-xs font-semibold text-[var(--ink-muted)] group-hover:text-[var(--ink-primary)]">
            {subtitle}
          </span>
        </Link>

        <ThemeToggle />
      </header>

      {/* Bold Signature Framed Page Canvas */}
      <div className="mx-auto max-w-4xl px-3 pb-28 sm:px-4">
        <main
          className={`min-h-[calc(100vh-175px)] rounded-[28px] border-[3.5px] bg-[var(--bg-canvas)] p-4 sm:p-7 ${
            FRAME_STYLES[accent]
          } ${graphPaper ? "bg-graph-paper" : ""}`}
        >
          {children}
        </main>
      </div>

      {/* Fixed 5-Color Tactile Bottom Dock */}
      <nav
        aria-label="Primary navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 px-2 pt-1.5 pb-2 backdrop-blur"
      >
        <div className="mx-auto grid max-w-4xl grid-cols-5 gap-1.5 sm:gap-2.5">
          {DOCK_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center justify-center rounded-2xl px-1 py-2 transition-transform active:scale-95 ${
                  item.bg
                } ${item.text} ${
                  active ? "-translate-y-1 shadow-md ring-2 ring-black/15 dark:ring-white/25" : "opacity-92 hover:opacity-100"
                }`}
              >
                {active && (
                  <span className="mb-0.5 h-1.5 w-1.5 rounded-full bg-current" />
                )}
                <span className="font-display text-base leading-none font-extrabold sm:text-lg">
                  {item.top}
                </span>
                <span className="mt-1 text-[11px] leading-none font-semibold tracking-tight sm:text-xs">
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
