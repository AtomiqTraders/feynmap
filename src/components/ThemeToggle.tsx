"use client";

import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const toggleTheme = () => {
    const root = document.documentElement;
    const isDark = root.classList.toggle("dark");
    try {
      localStorage.setItem("feynmap-theme", isDark ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle light and dark theme"
      className="inline-flex items-center gap-1 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1 transition hover:border-[var(--ink-muted)]"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FF7A1A] text-[#181A2A] shadow-xs transition dark:bg-transparent dark:text-[var(--ink-primary)] dark:shadow-none">
        <Sun className="h-4 w-4 stroke-[2.4]" />
      </span>
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-transparent text-[var(--ink-primary)] transition dark:bg-[#FF7A1A] dark:text-[#181A2A] dark:shadow-xs">
        <Moon className="h-4 w-4 stroke-[2.4]" />
      </span>
    </button>
  );
}
