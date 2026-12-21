"use client";
import { Suspense, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import {
  beginRouteOpen,
  clearRouteOpen,
  inferRouteMeta,
  useRouteOpen,
} from "@/lib/routeOpen";

function RouteOpeningInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams?.toString() || "";
  const opening = useRouteOpen();

  // Clear the exact instant Next.js finishes navigating
  useEffect(() => {
    clearRouteOpen();
  }, [pathname, searchKey]);

  // Auto-detect any internal <Link> tap across the entire app
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href") || "";
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
        return;
      }

      try {
        const dest = new URL(anchor.href, window.location.href);
        if (dest.origin !== window.location.origin) return;
        const curKey = `${window.location.pathname}${window.location.search}`;
        const nextKey = `${dest.pathname}${dest.search}`;
        if (curKey === nextKey) return;

        const meta = inferRouteMeta(dest.pathname);
        const custom = anchor.dataset.openLabel?.trim();
        beginRouteOpen(custom || meta.label, meta.accent);
      } catch {
        // ignore invalid URLs
      }
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  if (!opening) return null;

  return (
    <>
      {/* Top edge sweep bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] overflow-hidden bg-transparent"
      >
        <div
          className="animate-feynmap-sweep h-full w-2/5 rounded-full"
          style={{ backgroundColor: opening.accent }}
        />
      </div>

      {/* Sleek bottom-docked Opening pill */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed right-3 bottom-[76px] left-3 z-[70] flex justify-center sm:right-6 sm:bottom-[84px] sm:left-auto sm:justify-end"
      >
        <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-3.5 py-2 shadow-xl backdrop-blur-md">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${opening.accent}22`, color: opening.accent }}
          >
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          </span>
          <div className="min-w-0 pr-1">
            <p className="max-w-[210px] truncate font-display text-xs font-extrabold text-[var(--ink-primary)] sm:max-w-[260px]">
              {opening.label}
            </p>
            <p className="font-mono text-[10px] text-[var(--ink-muted)]">
              Loading saved view...
            </p>
          </div>
          <span className="flex items-center gap-1 pr-0.5">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full" style={{ backgroundColor: opening.accent, animationDelay: "0ms" }} />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full" style={{ backgroundColor: opening.accent, animationDelay: "120ms" }} />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full" style={{ backgroundColor: opening.accent, animationDelay: "240ms" }} />
          </span>
        </div>
      </div>
    </>
  );
}

export function RouteOpeningIndicator() {
  return (
    <Suspense fallback={null}>
      <RouteOpeningInner />
    </Suspense>
  );
}
