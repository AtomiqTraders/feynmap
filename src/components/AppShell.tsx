"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";
import { DockFluidOverlay } from "./DockFluidOverlay";
import { useWorkspace } from "@/lib/workspaceStore";

type AccentKey = "ink" | "orange" | "teal" | "green" | "blue" | "purple" | "yellow";

const FRAME_STYLES: Record<AccentKey, { border: string; flash: string }> = {
  ink: { border: "border-[#181A2A] dark:border-[#F5F4F0]", flash: "rgba(255, 122, 26, 0.32)" },
  orange: { border: "border-[#FF7A1A]", flash: "rgba(255, 122, 26, 0.42)" },
  teal: { border: "border-[#14B8A6]", flash: "rgba(20, 184, 166, 0.42)" },
  green: { border: "border-[#2ECC71]", flash: "rgba(46, 204, 113, 0.42)" },
  blue: { border: "border-[#2B3CF0] dark:border-[#5C6CFF]", flash: "rgba(43, 60, 240, 0.42)" },
  purple: { border: "border-[#B98EFF]", flash: "rgba(185, 142, 255, 0.42)" },
  yellow: { border: "border-[#FFC119]", flash: "rgba(255, 193, 25, 0.45)" },
};

const DOCK_ITEMS = [
  { href: "/labs", top: "23", label: "Labs", bg: "bg-[#FF7A1A]", text: "text-[#181A2A]", flash: "rgba(255, 122, 26, 0.42)" },
  { href: "/learn", top: "∞", label: "Learn", bg: "bg-[#14B8A6]", text: "text-[#181A2A]", flash: "rgba(20, 184, 166, 0.42)" },
  { href: "/map", top: "Map", label: "Graph", bg: "bg-[#2ECC71]", text: "text-[#181A2A]", flash: "rgba(46, 204, 113, 0.42)" },
  { href: "/check", top: "+", label: "Check", bg: "bg-[#2B3CF0]", text: "text-white", flash: "rgba(43, 60, 240, 0.42)" },
  { href: "/teach", top: "AI", label: "Milo", bg: "bg-[#B98EFF]", text: "text-[#181A2A]", flash: "rgba(185, 142, 255, 0.42)" },
  { href: "/builder", top: "Hi", label: "Builder", bg: "bg-[#FFC119]", text: "text-[#181A2A]", flash: "rgba(255, 193, 25, 0.45)" },
];

export function AppShell({ subtitle, accent = "ink", graphPaper = false, children }: {
  subtitle: string; accent?: AccentKey; graphPaper?: boolean; children: React.ReactNode;
}) {
  const pathname = usePathname();
  const ws = useWorkspace();
  const [navigating, setNavigating] = useState(false);
  const [pressedHref, setPressedHref] = useState<string | null>(null);
  const [frameFlashKey, setFrameFlashKey] = useState(0);
  const [flashColor, setFlashColor] = useState(FRAME_STYLES[accent].flash);

  useEffect(() => {
    setNavigating(false);
    setPressedHref(null);
    setFrameFlashKey((k) => k + 1);
    setFlashColor(FRAME_STYLES[accent].flash);
  }, [pathname, accent]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors">
      {navigating && (
        <div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-1 overflow-hidden">
          <div className="animate-feynmap-sweep h-full w-1/3 rounded-full bg-[#FF7A1A]" />
        </div>
      )}

      <header className="mx-auto flex w-full max-w-[1520px] items-center justify-between gap-3 px-4 pt-3 pb-2.5 sm:px-6 lg:px-8">
        <Link href="/" onClick={() => { if (pathname !== "/") setNavigating(true); }} className="group flex shrink-0 items-center gap-2 whitespace-nowrap leading-none">
          <span className="font-display text-xl font-extrabold tracking-tight sm:text-3xl">
            feyn<span className="relative inline-block">map<span className="animate-feynmap-dot ml-0.5 inline-block h-2 w-2 rounded-full bg-[#FF7A1A] align-super" /></span>
          </span>
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--ink-muted)] sm:px-2.5 sm:text-[11px]">{subtitle}</span>
        </Link>
        <div className="flex shrink-0 items-center gap-2">
          {pathname !== "/" && (
            <Link href="/" onClick={() => setNavigating(true)} className="hidden rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-display text-xs font-bold sm:inline-flex">Home</Link>
          )}
          <Link href="/space" onClick={() => { if (pathname !== "/space") setNavigating(true); }} className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 font-display text-xs font-extrabold transition ${pathname === "/space" ? "border-[#B98EFF] bg-[#B98EFF] text-[#181A2A]" : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[#B98EFF]"}`}><span className={`h-2 w-2 rounded-full ${pathname === "/space" ? "bg-[#181A2A]" : "bg-[#B98EFF]"}`} />Space</Link>
          <ThemeToggle />
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1520px] px-3 pb-24 sm:px-6 lg:px-8">
        <main key={`${pathname}-${frameFlashKey}`} style={{ "--frame-flash": flashColor } as React.CSSProperties} className={`animate-feynmap-page-enter animate-feynmap-frame-flash min-h-[calc(100dvh-152px)] overflow-x-clip rounded-[24px] border-[3.5px] bg-[var(--bg-canvas)] p-4 transition-colors duration-300 sm:rounded-[28px] sm:p-6 lg:p-8 xl:p-10 ${FRAME_STYLES[accent].border} ${graphPaper ? "bg-graph-paper" : ""}`}>
          {children}
        </main>
      </div>

      <nav aria-label="Primary navigation" className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 px-1.5 pt-1.5 pb-2 backdrop-blur sm:px-6">
        <div className="mx-auto grid w-full max-w-3xl grid-cols-6 gap-1 sm:gap-2 lg:max-w-5xl">
          {DOCK_ITEMS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href + "/")) ||
              (item.href === "/learn" && (pathname === "/build" || pathname.startsWith("/build/")));
            const isPressed = pressedHref === item.href;
            const isWorking =
              (item.href === "/check" && (ws.photoStatus === "reading" || ws.mapStatus === "building")) ||
              (item.href === "/learn" && (ws.learnStatus === "building" || ws.buildStatus === "building")) ||
              (item.href === "/teach" && Boolean(ws.teachBusyLabel));
            const isReady =
              !isWorking && (
                (item.href === "/map" && ws.mapBanner) ||
                (item.href === "/check" && ws.photoBanner) ||
                (item.href === "/learn" && (ws.learnBanner || ws.buildBanner)) ||
                (item.href === "/teach" && Boolean(ws.teachBanner))
              );
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => { setPressedHref(item.href); setFlashColor(item.flash); setFrameFlashKey((k) => k + 1); if (pathname !== item.href) setNavigating(true); }}
                className={`relative flex flex-col items-center justify-center overflow-hidden rounded-2xl px-0.5 py-1.5 transition-all duration-200 active:scale-90 sm:flex-row sm:gap-1.5 sm:px-2 sm:py-2.5 ${item.bg} ${item.text} ${isPressed ? "translate-y-0.5 scale-95 shadow-inner" : isWorking ? "-translate-y-1.5 shadow-lg ring-2 ring-[#181A2A]/75 dark:ring-white/90 opacity-100" : active ? "-translate-y-1.5 shadow-lg ring-2 ring-black/20 dark:ring-white/30" : "opacity-92 hover:-translate-y-1 hover:opacity-100"}`}
              >
                {isWorking && <DockFluidOverlay href={item.href} />}
                {isReady && (
                  <span className="absolute top-1 right-1 z-20 flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-90" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#181A2A] ring-1 ring-white dark:bg-white dark:ring-[#181A2A]" />
                  </span>
                )}
                {active && <span className="animate-feynmap-pill-dot relative z-10 h-1.5 w-1.5 rounded-full bg-current" />}
                <span className="relative z-10 font-display text-xs leading-none font-extrabold sm:text-base">{item.top}</span>
                <span className="relative z-10 mt-0.5 text-[9px] leading-none font-bold tracking-tight sm:mt-0 sm:text-xs">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
