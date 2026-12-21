"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2, X } from "lucide-react";
import { dismissBanner, useWorkspace } from "@/lib/workspaceStore";

export function BackgroundJobBanner() {
  const pathname = usePathname();
  const ws = useWorkspace();

  if (ws.mapStatus === "building" && pathname !== "/check") {
    return (
      <div className="fixed top-16 left-1/2 z-50 -translate-x-1/2">
        <div className="flex items-center gap-2 rounded-full border-2 border-[#FF7A1A] bg-[var(--bg-surface)] px-4 py-2 font-display text-xs font-extrabold shadow-lg">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FF7A1A]" />
          <span>Building prerequisite map...</span>
        </div>
      </div>
    );
  }

  if (ws.photoStatus === "reading" && pathname !== "/check") {
    return (
      <div className="fixed top-16 left-1/2 z-50 -translate-x-1/2">
        <div className="flex items-center gap-2 rounded-full border-2 border-[#2B3CF0] bg-[var(--bg-surface)] px-4 py-2 font-display text-xs font-extrabold shadow-lg">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2B3CF0]" />
          <span>Reading uploaded photo...</span>
        </div>
      </div>
    );
  }

  if (ws.mapBanner && pathname !== "/map") {
    return (
      <div className="fixed top-16 left-1/2 z-50 -translate-x-1/2">
        <div className="flex items-center gap-2 rounded-full border-2 border-[#2ECC71] bg-[var(--bg-surface)] py-1.5 pr-2 pl-3.5 text-xs shadow-lg">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2ECC71]" />
          <span className="max-w-[160px] truncate font-display font-extrabold sm:max-w-[240px]">
            Map ready
          </span>
          <Link
            href="/map"
            onClick={() => dismissBanner("map")}
            className="inline-flex items-center gap-1 rounded-full bg-[#2ECC71] px-3 py-1 font-display text-[11px] font-extrabold text-[#181A2A]"
          >
            Open <ArrowRight className="h-3 w-3" />
          </Link>
          <button type="button" onClick={() => dismissBanner("map")} aria-label="Dismiss" className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  if (ws.photoBanner && pathname !== "/check") {
    return (
      <div className="fixed top-16 left-1/2 z-50 -translate-x-1/2">
        <div className="flex items-center gap-2 rounded-full border-2 border-[#2B3CF0] bg-[var(--bg-surface)] py-1.5 pr-2 pl-3.5 text-xs shadow-lg">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2B3CF0]" />
          <span className="font-display font-extrabold">Photo ready</span>
          <Link
            href="/check"
            onClick={() => dismissBanner("photo")}
            className="inline-flex items-center gap-1 rounded-full bg-[#2B3CF0] px-3 py-1 font-display text-[11px] font-extrabold text-white"
          >
            Review <ArrowRight className="h-3 w-3" />
          </Link>
          <button type="button" onClick={() => dismissBanner("photo")} aria-label="Dismiss" className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return null;
}
