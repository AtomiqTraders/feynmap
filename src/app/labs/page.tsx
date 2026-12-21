"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Maximize2, Minimize2, Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  FaultLineSandbox,
  LAB_META,
  LabId,
} from "@/components/FaultLineSandbox";
import { DEMO_CASES } from "@/lib/demos";
import {
  getPhetBySlug,
  getPhetEmbedUrl,
  matchPhetFromText,
  PHET_CATALOG,
} from "@/lib/phetCatalog";
import { loadSession, saveSession } from "@/lib/session";

const VALID_CUSTOM: LabId[] = ["projectile", "recursion", "chain-rule", "bayes"];
type LabMode = { kind: "phet"; slug: string } | { kind: "custom"; id: LabId };
type FilterKey = "All" | "Physics" | "Chemistry" | "Math" | "Break-It";

function getFolderStyle(subject: string) {
  if (subject === "Physics") {
    return {
      tabBg: "bg-[#2B3CF0] text-white",
      border: "border-[#2B3CF0] dark:border-[#5C6CFF]",
    };
  }
  if (subject === "Chemistry") {
    return {
      tabBg: "bg-[#2ECC71] text-[#181A2A]",
      border: "border-[#2ECC71]",
    };
  }
  if (subject === "Math") {
    return {
      tabBg: "bg-[#FFC119] text-[#181A2A]",
      border: "border-[#FFC119]",
    };
  }
  return {
    tabBg: "bg-[#FF7A1A] text-[#181A2A]",
    border: "border-[#FF7A1A]",
  };
}

function LabsInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramPhet = searchParams.get("phet");
  const paramLab = searchParams.get("lab") as LabId | null;

  const [mode, setMode] = useState<LabMode>({
    kind: "phet",
    slug: "projectile-motion",
  });
  const [filterSubject, setFilterSubject] = useState<FilterKey>("All");
  const [search, setSearch] = useState("");
  const [matchedReason, setMatchedReason] = useState<string | null>(null);
  const [theaterOpen, setTheaterOpen] = useState(false);
  const theaterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (paramPhet && getPhetBySlug(paramPhet)) {
      setMode({ kind: "phet", slug: paramPhet });
      setMatchedReason(null);
      return;
    }

    if (paramLab && VALID_CUSTOM.includes(paramLab)) {
      if (paramLab === "projectile") {
        setMode({ kind: "phet", slug: "projectile-motion" });
      } else {
        setMode({ kind: "custom", id: paramLab });
      }
      setMatchedReason(null);
      return;
    }

    const session = loadSession();
    const diag = session.diagnosis;
    const directPhet =
      getPhetBySlug(diag.recommendedPhetSlug) ??
      getPhetBySlug(diag.nodes.find((n) => n.phetSlug)?.phetSlug) ??
      matchPhetFromText(
        `${diag.subject} ${diag.targetConcept} ${diag.misconceptionTitle} ${session.problem}`
      );

    if (directPhet) {
      setMode({ kind: "phet", slug: directPhet.slug });
      setMatchedReason(
        `Auto-matched PhET simulation for your map (${diag.subject}: ${diag.targetConcept})`
      );
      return;
    }

    const customNode = diag.nodes.find(
      (n) => n.sandboxType && VALID_CUSTOM.includes(n.sandboxType)
    );
    if (customNode?.sandboxType) {
      setMode({ kind: "custom", id: customNode.sandboxType });
      setMatchedReason(`Matched Break-It Lab for your map (${diag.subject})`);
      return;
    }

    setMatchedReason(
      `Your active map (${diag.subject}) doesn't need a lab—try any sim below or teach Milo directly.`
    );
  }, [paramPhet, paramLab]);

  const activePhet = mode.kind === "phet" ? getPhetBySlug(mode.slug) : null;
  const activeCustomMeta =
    mode.kind === "custom"
      ? LAB_META.find((l) => l.id === mode.id) ?? LAB_META[0]
      : null;

  const hasProjectileAlt =
    (mode.kind === "phet" && mode.slug === "projectile-motion") ||
    (mode.kind === "custom" && mode.id === "projectile");

  const physicsCount = PHET_CATALOG.filter((s) => s.subject === "Physics").length;
  const chemCount = PHET_CATALOG.filter((s) => s.subject === "Chemistry").length;
  const mathCount = PHET_CATALOG.filter((s) => s.subject === "Math").length;
  const breakItCount = LAB_META.filter((l) => l.id !== "projectile").length;
  const totalCount = PHET_CATALOG.length + breakItCount;

  const filterPills: { key: FilterKey; label: string; count: number; dot?: string }[] = [
    { key: "All", label: "All", count: totalCount },
    { key: "Physics", label: "Physics", count: physicsCount, dot: "bg-[#2B3CF0]" },
    { key: "Chemistry", label: "Chemistry", count: chemCount, dot: "bg-[#2ECC71]" },
    { key: "Math", label: "Math", count: mathCount, dot: "bg-[#FFC119]" },
    { key: "Break-It", label: "Break-It", count: breakItCount, dot: "bg-[#FF7A1A]" },
  ];

  const filteredPhet = PHET_CATALOG.filter((sim) => {
    if (filterSubject === "Break-It") return false;
    if (filterSubject !== "All" && sim.subject !== filterSubject) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      sim.title.toLowerCase().includes(q) ||
      sim.summary.toLowerCase().includes(q) ||
      sim.keywords.some((k) => k.includes(q))
    );
  });

  const filteredCustom = LAB_META.filter((lab) => {
    if (lab.id === "projectile") return false;
    if (filterSubject !== "All" && filterSubject !== "Break-It") return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      lab.title.toLowerCase().includes(q) ||
      lab.subtitle.toLowerCase().includes(q) ||
      lab.badge.toLowerCase().includes(q)
    );
  });

  const openLinkedTeach = () => {
    if (mode.kind === "custom" && activeCustomMeta) {
      const demo = DEMO_CASES[activeCustomMeta.demoIndex];
      const current = loadSession();
      const alreadyOnDemo = current.diagnosis.nodes.some(
        (n) => n.id === activeCustomMeta.nodeId
      );
      if (!alreadyOnDemo) {
        saveSession({
          problem: demo.problem,
          studentWork: demo.studentWork,
          diagnosis: demo.precomputed,
          repairedIds: [],
          updatedAt: Date.now(),
        });
      }
      router.push(`/teach?node=${encodeURIComponent(activeCustomMeta.nodeId)}`);
      return;
    }
    router.push("/teach");
  };

  return (
    <div className="space-y-6">
      {/* Header matching techartist Demos page */}
      <div>
        <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
          Free to try in the browser
        </p>
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          <span
            className="marker-highlight"
            style={{ "--marker-color": "#FF7A1A" } as React.CSSProperties}
          >
            Labs
          </span>
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
          Interactive PhET simulations and Break-It machines opened up. Play
          with the real rules, then explain them to Milo.
        </p>
      </div>

      {matchedReason && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs">
          <span className="text-[var(--ink-muted)]">{matchedReason}</span>
          <Link
            href="/teach"
            className="shrink-0 font-display text-xs font-bold text-[#FF7A1A] hover:underline"
          >
            Teach Milo →
          </Link>
        </div>
      )}

      {/* Active Simulation Stage */}
      <section className="rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">
              {mode.kind === "phet"
                ? `PhET Colorado · ${activePhet?.subject}`
                : `Break-It Lab · ${activeCustomMeta?.badge}`}
            </span>
            <h2 className="mt-1 font-display text-xl font-extrabold">
              {mode.kind === "phet" ? activePhet?.title : activeCustomMeta?.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasProjectileAlt && (
              <div className="inline-flex rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5 font-mono text-[10px]">
                <button
                  type="button"
                  onClick={() => setMode({ kind: "phet", slug: "projectile-motion" })}
                  className={`rounded-full px-2.5 py-1 font-bold transition ${
                    mode.kind === "phet"
                      ? "bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
                      : "text-[var(--ink-muted)]"
                  }`}
                >
                  PhET Sim
                </button>
                <button
                  type="button"
                  onClick={() => setMode({ kind: "custom", id: "projectile" })}
                  className={`rounded-full px-2.5 py-1 font-bold transition ${
                    mode.kind === "custom"
                      ? "bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
                      : "text-[var(--ink-muted)]"
                  }`}
                >
                  Break-It
                </button>
              </div>
            )}

            {mode.kind === "phet" && activePhet && (
              <button
                type="button"
                onClick={() => {
                  setTheaterOpen(true);
                  requestAnimationFrame(() => {
                    theaterRef.current?.requestFullscreen?.().catch(() => {});
                  });
                }}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 font-display text-xs font-bold transition hover:border-[#FF7A1A]"
              >
                Fullscreen
                <Maximize2 className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {mode.kind === "phet" && activePhet ? (
          <div>
            <p className="mb-3 text-xs text-[var(--ink-muted)]">
              {activePhet.summary}
            </p>
            <div className="relative h-[380px] w-full overflow-hidden rounded-xl border-2 border-[var(--border-subtle)] bg-black sm:h-[480px] lg:h-[560px] xl:h-[620px]">
              <iframe
                key={activePhet.slug}
                src={getPhetEmbedUrl(activePhet.slug)}
                title={`PhET Simulation: ${activePhet.title}`}
                className="h-full w-full border-0"
                allowFullScreen
              />
            </div>
            <p className="mt-2 font-mono text-[10px] text-[var(--ink-muted)]">
              Powered by PhET Interactive Simulations, University of Colorado Boulder (CC-BY 4.0)
            </p>
          </div>
        ) : (
          <FaultLineSandbox type={mode.kind === "custom" ? mode.id : null} />
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-4">
          <Link
            href="/map"
            className="font-display text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            ← Back to Map
          </Link>
          <button
            type="button"
            onClick={openLinkedTeach}
            className="inline-flex items-center gap-2 rounded-full bg-[#FF7A1A] px-5 py-2.5 font-display text-xs font-extrabold text-[#181A2A] transition hover:brightness-105"
          >
            It Clicks! Teach Milo
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Scrollable Pill Filters + Search */}
      <div className="space-y-3 pt-2">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {filterPills.map((pill) => {
            const active = filterSubject === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setFilterSubject(pill.key)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border-2 px-4 py-2 font-display text-xs font-bold transition ${
                  active
                    ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--ink-muted)]"
                }`}
              >
                {pill.dot && <span className={`h-2.5 w-2.5 rounded-full ${pill.dot}`} />}
                <span>{pill.label}</span>
                <span className="font-mono text-[11px] opacity-75">{pill.count}</span>
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter labs: Ohm, pH, Gravity, Optics, Recursion..."
            className="w-full rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pr-4 pl-10 text-xs font-medium outline-none focus:border-[var(--ink-primary)]"
          />
        </div>
      </div>

      {/* Folder-Tab Lab Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 2xl:grid-cols-4">
        {filteredPhet.map((sim) => {
          const active = mode.kind === "phet" && mode.slug === sim.slug;
          const style = getFolderStyle(sim.subject);
          return (
            <button
              key={sim.slug}
              type="button"
              onClick={() => {
                setMode({ kind: "phet", slug: sim.slug });
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="group text-left transition-transform hover:-translate-y-0.5"
            >
              <div className="pl-3">
                <span
                  className={`inline-block rounded-t-xl px-3 py-1 font-display text-[11px] font-extrabold ${style.tabBg}`}
                >
                  {sim.subject}
                </span>
              </div>
              <div
                className={`rounded-2xl border-[3px] p-4 ${style.border} ${
                  active
                    ? "bg-[var(--bg-subtle)]"
                    : "bg-[var(--bg-surface)]"
                }`}
              >
                <p className="font-display text-base font-extrabold leading-snug">
                  {sim.title}
                </p>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                  {sim.summary}
                </p>
                <span className="mt-3 inline-block font-display text-xs font-bold">
                  {active ? "Playing above ↑" : "Open lab →"}
                </span>
              </div>
            </button>
          );
        })}

        {filteredCustom.map((lab) => {
          const active = mode.kind === "custom" && mode.id === lab.id;
          const style = getFolderStyle("Break-It");
          return (
            <button
              key={lab.id}
              type="button"
              onClick={() => {
                setMode({ kind: "custom", id: lab.id });
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="group text-left transition-transform hover:-translate-y-0.5"
            >
              <div className="pl-3">
                <span
                  className={`inline-block rounded-t-xl px-3 py-1 font-display text-[11px] font-extrabold ${style.tabBg}`}
                >
                  Break-It · {lab.badge}
                </span>
              </div>
              <div
                className={`rounded-2xl border-[3px] p-4 ${style.border} ${
                  active
                    ? "bg-[var(--bg-subtle)]"
                    : "bg-[var(--bg-surface)]"
                }`}
              >
                <p className="font-display text-base font-extrabold leading-snug">
                  {lab.title}
                </p>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                  {lab.subtitle}
                </p>
                <span className="mt-3 inline-block font-display text-xs font-bold">
                  {active ? "Playing above ↑" : "Open lab →"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {theaterOpen && mode.kind === "phet" && activePhet && (
        <div
          ref={theaterRef}
          className="fixed inset-0 z-50 flex flex-col bg-[#191D2E] p-3 text-[#F5F4F0] sm:p-5"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#FF7A1A] bg-[#22273D] px-4 py-2.5">
            <div className="min-w-0">
              <span className="font-mono text-[10px] font-bold uppercase text-[#FF7A1A]">
                feynmap · In-App Lab Theater
              </span>
              <p className="truncate font-display text-sm font-extrabold sm:text-base">
                {activePhet.title}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openLinkedTeach}
                className="rounded-full bg-[#FF7A1A] px-3.5 py-1.5 font-display text-xs font-extrabold text-[#181A2A]"
              >
                Teach Milo →
              </button>
              <button
                type="button"
                onClick={() => {
                  if (document.fullscreenElement) {
                    document.exitFullscreen?.().catch(() => {});
                  }
                  setTheaterOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#353D5E] bg-[#191D2E] px-3.5 py-1.5 font-display text-xs font-bold text-[#F5F4F0]"
              >
                <Minimize2 className="h-3.5 w-3.5" />
                Exit
              </button>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden rounded-2xl border-[3px] border-[#FF7A1A] bg-black">
            <iframe
              src={getPhetEmbedUrl(activePhet.slug)}
              title={`Fullscreen PhET Simulation: ${activePhet.title}`}
              className="h-full w-full border-0"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default function LabsPage() {
  return (
    <AppShell subtitle="Labs" accent="orange">
      <Suspense
        fallback={
          <div className="py-16 text-center font-mono text-xs text-[var(--ink-muted)]">
            Loading interactive labs...
          </div>
        }
      >
        <LabsInner />
      </Suspense>
    </AppShell>
  );
}
