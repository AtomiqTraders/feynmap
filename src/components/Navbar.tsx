"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";

const STEPS = [
  { href: "/check", label: "1. Check", short: "1. Check" },
  { href: "/map", label: "2. Map", short: "2. Map" },
  { href: "/labs", label: "3. Labs", short: "3. Labs" },
  { href: "/teach", label: "4. Teach Milo", short: "4. Milo" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark size={28} />
          <span className="font-display text-lg font-bold tracking-tight">
            FeynMap
          </span>
        </Link>

        <nav
          aria-label="Study flow"
          className="hidden items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1 sm:flex"
        >
          {STEPS.map((step) => {
            const active = pathname === step.href;
            return (
              <Link
                key={step.href}
                href={step.href}
                className={`rounded-full px-3 py-1 font-mono text-xs font-medium transition ${
                  active
                    ? "bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {step.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>

      {pathname !== "/" && (
        <div className="flex items-center justify-center gap-1 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1.5 sm:hidden">
          {STEPS.map((step) => {
            const active = pathname === step.href;
            return (
              <Link
                key={step.href}
                href={step.href}
                className={`whitespace-nowrap rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium transition ${
                  active
                    ? "bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
                    : "text-[var(--ink-muted)]"
                }`}
              >
                {step.short}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
