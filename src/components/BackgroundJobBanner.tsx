"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Check, Loader2, X } from "lucide-react";
import { dismissBanner, useWorkspace } from "@/lib/workspaceStore";

function JobToast({
  accent,
  eyebrow,
  title,
  href,
  cta,
  busy,
  onDismiss,
}: {
  accent: string;
  eyebrow: string;
  title: string;
  href: string;
  cta?: string;
  busy?: boolean;
  onDismiss?: () => void;
}) {
  return (
    <div className="pointer-events-none fixed right-3 bottom-[74px] left-3 z-50 flex justify-center sm:right-6 sm:bottom-[82px] sm:left-auto sm:justify-end">
      <div className="pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 shadow-xl backdrop-blur-md sm:w-[340px]">
        <div className="flex items-center gap-3 px-3.5 py-2.5">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${accent}1F`, color: accent }}
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 stroke-[2.75]" />}
          </span>

          <Link href={href} onClick={onDismiss} className="min-w-0 flex-1">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider" style={{ color: accent }}>
              {eyebrow}
            </p>
            <p className="truncate font-display text-xs font-extrabold text-[var(--ink-primary)] sm:text-[13px]">
              {title}
            </p>
          </Link>

          {cta && (
            <Link
              href={href}
              onClick={onDismiss}
              className="inline-flex shrink-0 items-center gap-0.5 rounded-lg px-2.5 py-1.5 font-display text-[11px] font-extrabold text-[#181A2A] transition hover:brightness-105"
              style={{ backgroundColor: accent }}
            >
              {cta}
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          )}

          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss"
              className="shrink-0 rounded-lg p-1 text-[var(--ink-muted)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {busy && (
          <div className="h-[2.5px] w-full overflow-hidden bg-[var(--bg-subtle)]">
            <div className="animate-feynmap-sweep h-full w-1/3 rounded-full" style={{ backgroundColor: accent }} />
          </div>
        )}
      </div>
    </div>
  );
}

export function BackgroundJobBanner() {
  const pathname = usePathname();
  const ws = useWorkspace();

  if (ws.mapStatus === "building" && pathname !== "/check") {
    return <JobToast busy accent="#FF7A1A" eyebrow="Working in background" title="Building prerequisite map" href="/check" />;
  }
  if (ws.photoStatus === "reading" && pathname !== "/check") {
    return <JobToast busy accent="#2B3CF0" eyebrow="Working in background" title="Extracting text & diagrams" href="/check" />;
  }
  if (ws.learnStatus === "building" && pathname !== "/learn") {
    return <JobToast busy accent="#14B8A6" eyebrow="Working in background" title="Building learning roadmap" href="/learn" />;
  }
  if (ws.buildStatus === "building" && pathname !== "/build") {
    return <JobToast busy accent="#14B8A6" eyebrow="Working in background" title="Designing project blueprint" href="/build" />;
  }
  if (ws.teachBusyLabel && pathname !== "/teach") {
    return <JobToast busy accent="#B98EFF" eyebrow="Milo is thinking" title={ws.teachBusyLabel} href="/teach" />;
  }

  if (ws.mapBanner && pathname !== "/map") {
    return <JobToast accent="#2ECC71" eyebrow="Map ready" title={ws.lastMapTitle || "Prerequisite map built"} href="/map" cta="Open" onDismiss={() => dismissBanner("map")} />;
  }
  if (ws.learnBanner && ws.lastLearnId && !pathname.startsWith("/learn/roadmap")) {
    return <JobToast accent="#14B8A6" eyebrow="Roadmap ready" title={ws.lastLearnTitle} href={`/learn/roadmap?id=${encodeURIComponent(ws.lastLearnId)}`} cta="Open" onDismiss={() => dismissBanner("learn")} />;
  }
  if (ws.buildBanner && ws.lastBuildId && !pathname.startsWith("/build/blueprint")) {
    return <JobToast accent="#14B8A6" eyebrow="Blueprint ready" title={ws.lastBuildTitle} href={`/build/blueprint?id=${encodeURIComponent(ws.lastBuildId)}`} cta="Open" onDismiss={() => dismissBanner("build")} />;
  }
  if (ws.teachBanner && pathname !== "/teach") {
    return <JobToast accent="#B98EFF" eyebrow={ws.teachBanner.passed ? "Milo passed" : "Milo replied"} title={ws.teachBanner.label} href={`/teach?node=${encodeURIComponent(ws.teachBanner.nodeId)}`} cta="View" onDismiss={() => dismissBanner("teach")} />;
  }
  if (ws.photoBanner && pathname !== "/check") {
    return <JobToast accent="#2B3CF0" eyebrow="Photo extracted" title="Ready to review in Check" href="/check" cta="Review" onDismiss={() => dismissBanner("photo")} />;
  }

  return null;
}
