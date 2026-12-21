"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2, X } from "lucide-react";
import { dismissBanner, useWorkspace } from "@/lib/workspaceStore";

function BusyPill({ border, color, text }: { border: string; color: string; text: string }) {
  return (
    <div className="fixed top-16 left-1/2 z-50 -translate-x-1/2">
      <div className={`flex items-center gap-2 rounded-full border-2 ${border} bg-[var(--bg-surface)] px-4 py-2 font-display text-xs font-extrabold shadow-lg`}>
        <Loader2 className={`h-3.5 w-3.5 animate-spin ${color}`} />
        <span className="max-w-[230px] truncate">{text}</span>
      </div>
    </div>
  );
}

function ReadyPill({ border, iconColor, btnCls, label, href, cta, onDismiss }: {
  border: string; iconColor: string; btnCls: string; label: string; href: string; cta: string; onDismiss: () => void;
}) {
  return (
    <div className="fixed top-16 left-1/2 z-50 -translate-x-1/2">
      <div className={`flex items-center gap-2 rounded-full border-2 ${border} bg-[var(--bg-surface)] py-1.5 pr-2 pl-3.5 text-xs shadow-lg`}>
        <CheckCircle2 className={`h-4 w-4 shrink-0 ${iconColor}`} />
        <span className="max-w-[155px] truncate font-display font-extrabold sm:max-w-[230px]">{label}</span>
        <Link href={href} onClick={onDismiss} className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-display text-[11px] font-extrabold ${btnCls}`}>
          {cta} <ArrowRight className="h-3 w-3" />
        </Link>
        <button type="button" onClick={onDismiss} aria-label="Dismiss" className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function BackgroundJobBanner() {
  const pathname = usePathname();
  const ws = useWorkspace();

  if (ws.mapStatus === "building" && pathname !== "/check") return <BusyPill border="border-[#FF7A1A]" color="text-[#FF7A1A]" text="Building prerequisite map..." />;
  if (ws.photoStatus === "reading" && pathname !== "/check") return <BusyPill border="border-[#2B3CF0]" color="text-[#2B3CF0]" text="Reading uploaded photo..." />;
  if (ws.learnStatus === "building" && pathname !== "/learn") return <BusyPill border="border-[#14B8A6]" color="text-[#14B8A6]" text="Building learning roadmap..." />;
  if (ws.buildStatus === "building" && pathname !== "/build") return <BusyPill border="border-[#14B8A6]" color="text-[#14B8A6]" text="Designing project blueprint..." />;
  if (ws.teachBusyLabel && pathname !== "/teach") return <BusyPill border="border-[#B98EFF]" color="text-[#B98EFF]" text={`Milo thinking on ${ws.teachBusyLabel}...`} />;

  if (ws.mapBanner && pathname !== "/map") return <ReadyPill border="border-[#2ECC71]" iconColor="text-[#2ECC71]" btnCls="bg-[#2ECC71] text-[#181A2A]" label="Map ready" href="/map" cta="Open" onDismiss={() => dismissBanner("map")} />;
  if (ws.learnBanner && ws.lastLearnId && !pathname.startsWith("/learn/roadmap")) return <ReadyPill border="border-[#14B8A6]" iconColor="text-[#14B8A6]" btnCls="bg-[#14B8A6] text-[#181A2A]" label={`Roadmap: ${ws.lastLearnTitle}`} href={`/learn/roadmap?id=${encodeURIComponent(ws.lastLearnId)}`} cta="Open" onDismiss={() => dismissBanner("learn")} />;
  if (ws.buildBanner && ws.lastBuildId && !pathname.startsWith("/build/blueprint")) return <ReadyPill border="border-[#14B8A6]" iconColor="text-[#14B8A6]" btnCls="bg-[#14B8A6] text-[#181A2A]" label={`Blueprint: ${ws.lastBuildTitle}`} href={`/build/blueprint?id=${encodeURIComponent(ws.lastBuildId)}`} cta="Open" onDismiss={() => dismissBanner("build")} />;
  if (ws.teachBanner && pathname !== "/teach") return <ReadyPill border="border-[#B98EFF]" iconColor="text-[#B98EFF]" btnCls="bg-[#B98EFF] text-[#181A2A]" label={ws.teachBanner.passed ? "Milo passed!" : "Milo replied"} href={`/teach?node=${encodeURIComponent(ws.teachBanner.nodeId)}`} cta="View" onDismiss={() => dismissBanner("teach")} />;
  if (ws.photoBanner && pathname !== "/check") return <ReadyPill border="border-[#2B3CF0]" iconColor="text-[#2B3CF0]" btnCls="bg-[#2B3CF0] text-white" label="Photo ready" href="/check" cta="Review" onDismiss={() => dismissBanner("photo")} />;

  return null;
}
