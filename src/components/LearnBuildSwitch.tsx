"use client";
import Link from "next/link";
import { Compass, Wrench } from "lucide-react";

export function LearnBuildSwitch({ active }: { active: "learn" | "build" }) {
  return (
    <div className="inline-flex rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
      <Link href="/learn" className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-display text-xs font-extrabold transition ${active === "learn" ? "bg-[#14B8A6] text-[#181A2A]" : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"}`}>
        <Compass className="h-3.5 w-3.5" /> Learn a Topic
      </Link>
      <Link href="/build" className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-display text-xs font-extrabold transition ${active === "build" ? "bg-[#14B8A6] text-[#181A2A]" : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"}`}>
        <Wrench className="h-3.5 w-3.5" /> Build a Project
      </Link>
    </div>
  );
}
