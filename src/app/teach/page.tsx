"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { VideoResources } from "@/components/VideoResources";
import {
  getDefaultSession,
  loadSession,
  markNodeRepaired,
  StudySession,
} from "@/lib/session";
import { TeachResponse } from "@/lib/types";
import { MiloVoiceMic } from "@/components/MiloVoiceMic";
import { MiloSpeakButton, MiloVoiceToggle } from "@/components/MiloSpeakButton";
import { speakAsMilo, stopMiloSpeech } from "@/lib/voice";
import { recordMiloAttempt } from "@/lib/progress";

interface ChatTurn {
  role: "student" | "milo";
  text: string;
  response?: TeachResponse;
}

function buildGentleHint(expectedPrinciple: string): string {
  const cleaned = expectedPrinciple.trim();
  if (!cleaned) {
    return "Start with the one rule that stays true even when the numbers change, then show how it applies to Milo's test case.";
  }
  const words = cleaned.split(/\s+/);
  const firstClause = cleaned.split(/[.!?]/)[0] || cleaned;
  return `Focus on this angle without copying textbook jargon: try framing "${
    words.length > 14 ? `${firstClause.slice(0, 95).trim()}...` : firstClause
  }" using a quick everyday analogy.`;
}

function TeachStudioInner() {
  const searchParams = useSearchParams();
  const requestedNodeId = searchParams.get("node");
  const fromParam = searchParams.get("from");
  const fromLearn = fromParam === "learn" || fromParam === "build";
  const returnHref = fromParam === "build" ? "/build/blueprint" : fromParam === "learn" ? "/learn/roadmap" : "/map";

  const [session, setSession] = useState<StudySession>(getDefaultSession);
  const [explanation, setExplanation] = useState("");
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [latestResult, setLatestResult] = useState<TeachResponse | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [autoVoice, setAutoVoice] = useState(false);
  useEffect(() => () => stopMiloSpeech(), []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setSession(loadSession());
    setTurns([]);
    setLatestResult(null);
    setExplanation("");
    setShowHint(false);
    setError("");
  }, [requestedNodeId]);

  const node =
    session.diagnosis.nodes.find((n) => n.id === requestedNodeId) ??
    session.diagnosis.nodes.find(
      (n) => n.id === session.diagnosis.rootCauseNodeId
    ) ??
    session.diagnosis.nodes[0];

  const matchedPhet =
    node.phetSlug || session.diagnosis.recommendedPhetSlug || null;
  const labHref = matchedPhet
    ? `/labs?phet=${encodeURIComponent(matchedPhet)}`
    : node.sandboxType
    ? `/labs?lab=${encodeURIComponent(node.sandboxType)}`
    : null;

  const attempts = turns.filter((t) => t.role === "student").length;
  const masteryScore = latestResult?.masteryScore ?? (session.repairedIds.includes(node.id) ? 95 : 0);

  const resetThread = () => {
    stopMiloSpeech();
    setTurns([]);
    setLatestResult(null);
    setExplanation("");
    setShowHint(false);
    setError("");
  };

  const handleTeach = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = explanation.trim();
    if (!clean) return;

    setLoading(true);
    setError("");

    const historyPayload = turns.map((t) => ({ role: t.role, text: t.text }));

    try {
      const res = await fetch("/api/teach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          node,
          gradeLevel: session.gradeLevel || session.diagnosis.gradeLevel || "",
          explanation: clean,
          history: historyPayload,
        }),
      });
      const json = (await res.json()) as TeachResponse & { error?: string };
      if (!res.ok) throw new Error(json.error || "Milo could not respond.");

      setTurns((prev) => [
        ...prev,
        { role: "student", text: clean },
        { role: "milo", text: json.miloReply, response: json },
      ]);
      setLatestResult(json);
      if (autoVoice) void speakAsMilo(json.miloReply);
      recordMiloAttempt({ nodeId: node.id, nodeLabel: node.label, subject: session.diagnosis.subject, masteryScore: json.masteryScore, passed: json.transferPassed });
      setExplanation("");

      if (json.transferPassed) {
        const updated = markNodeRepaired(node.id);
        setSession(updated);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href={returnHref}
          className="inline-flex items-center gap-1.5 font-display text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {fromParam === "build" ? "Back to Blueprint" : fromParam === "learn" ? "Back to Roadmap" : "Back to Map"}
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#B98EFF]/25 px-3 py-1 font-mono text-[11px] font-bold">
            Attempt {attempts} · Mastery {masteryScore}%
          </span>
          <MiloVoiceToggle enabled={autoVoice} onToggle={() => { if (autoVoice) stopMiloSpeech(); setAutoVoice((v) => !v); }} />
          {turns.length > 0 && (
            <button
              type="button"
              onClick={resetThread}
              className="inline-flex items-center gap-1 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 font-display text-xs font-bold transition hover:border-[var(--ink-primary)]"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Mastery Progress Strip */}
      <div className="rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] font-bold">
          <span className="text-[var(--ink-muted)]">
            Milo Transfer Mastery · {node.label}
          </span>
          <span>{masteryScore}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div
            className="h-full rounded-full bg-[#2ECC71] transition-all duration-300"
            style={{ width: `${Math.max(4, masteryScore)}%` }}
          />
        </div>
      </div>

      {/* 2-Column Layout on Tablet/Laptop/TV: Sticky Context Left, Live Teach-Back Right */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <aside className="min-w-0 space-y-4 lg:sticky lg:top-6 lg:col-span-5">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
              Feynman Teach-Back
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              <span
                className="marker-highlight"
                style={{ "--marker-color": "#B98EFF" } as React.CSSProperties}
              >
                {node.label}
              </span>
            </h1>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">{node.summary}</p>
          </div>

          <section className="space-y-3 rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
              <p className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">
                Milo&apos;s current belief
              </p>
              <p className="mt-1 text-sm italic">&ldquo;{node.miloBelief}&rdquo;</p>
            </div>

            <div className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
              <p className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">
                Milo&apos;s fresh test check
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                {node.transferProblem}
              </p>
            </div>

            <VideoResources
              node={node}
              subject={session.diagnosis.subject}
              collapsible
            />
          </section>

          {labHref && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#FF7A1A]/50 bg-[var(--cta-pop-soft)] px-4 py-3 text-xs">
              <span className="font-medium">Need to see it visually first?</span>
              <Link
                href={labHref}
                className="font-display text-xs font-extrabold text-[#FF7A1A] hover:underline"
              >
                {matchedPhet ? "Open PhET Lab →" : "Open Break-It Lab →"}
              </Link>
            </div>
          )}
        </aside>

        <section className="min-w-0 space-y-4 lg:col-span-7">
          {turns.length === 0 && (
            <div className="rounded-2xl border-2 border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)]/60 p-5 text-sm text-[var(--ink-muted)]">
              <strong className="font-display text-[var(--ink-primary)]">
                Milo is listening!
              </strong>{" "}
              Explain <strong>{node.label}</strong> below in your own everyday
              words. Milo will try the fresh test check using{" "}
              <em>only</em> what you teach.
            </div>
          )}

          {turns.length > 0 && (
            <div className="space-y-4">
              {turns.map((turn, idx) =>
                turn.role === "student" ? (
                  <div key={idx} className="flex justify-end">
                    <div className="max-w-[88%] rounded-2xl rounded-br-sm border-2 border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 text-sm leading-relaxed">
                      <p className="mb-1 font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">
                        Your Explanation
                      </p>
                      {turn.text}
                    </div>
                  </div>
                ) : (
                  <div
                    key={idx}
                    className="rounded-2xl border-[3px] border-[#B98EFF]/60 bg-[var(--bg-surface)] p-4 sm:p-5"
                  >
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2"><span className="font-display text-sm font-extrabold">
                        Milo
                      </span><MiloSpeakButton text={turn.text} /></div>
                      <div className="flex items-center gap-2">
                        {turn.response && (
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                              turn.response.transferPassed
                                ? "bg-[var(--node-fixed-soft)] text-[var(--node-fixed)]"
                                : "bg-[var(--node-shaky-soft)] text-[var(--node-shaky)]"
                            }`}
                          >
                            {turn.response.transferPassed
                              ? "Clicked for Milo!"
                              : "Still fuzzy for Milo"}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed">{turn.text}</p>

                    {turn.response?.transferAttempt && (
                      <div className="mt-3 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                        <p className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">
                          Milo tries the fresh check using your rule
                        </p>
                        <p className="mt-1 text-xs leading-relaxed">
                          {turn.response.transferAttempt}
                        </p>
                        {turn.response.failureTrace && (
                          <p className="mt-2 text-xs font-semibold text-[var(--node-root)]">
                            Where it got fuzzy: {turn.response.failureTrace}
                          </p>
                        )}
                      </div>
                    )}

                    {turn.response && (
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {turn.response.diff.understood.length > 0 && (
                          <div className="rounded-xl bg-[var(--node-fixed-soft)] p-3 text-xs">
                            <p className="mb-1 font-mono text-[10px] font-bold uppercase text-[var(--node-fixed)]">
                              Clicking
                            </p>
                            <ul className="space-y-1">
                              {turn.response.diff.understood.map((u, i) => (
                                <li key={i}>• {u}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {turn.response.diff.missing.length > 0 && (
                          <div className="rounded-xl bg-[var(--node-shaky-soft)] p-3 text-xs">
                            <p className="mb-1 font-mono text-[10px] font-bold uppercase text-[var(--node-shaky)]">
                              Still Fuzzy
                            </p>
                            <ul className="space-y-1">
                              {turn.response.diff.missing.map((m, i) => (
                                <li key={i}>• {m}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              )}
            </div>
          )}

          {latestResult?.transferPassed ? (
            <section className="rounded-2xl border-[3px] border-[#2ECC71] bg-[var(--node-fixed-soft)] p-5 text-center">
              <CheckCircle2 className="mx-auto mb-2 h-7 w-7 text-[var(--node-fixed)]" />
              <h2 className="font-display text-xl font-extrabold">
                Stepping stone repaired!
              </h2>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Milo solved the fresh check cleanly using your explanation.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={resetThread}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3 font-display text-xs font-bold"
                >
                  Practice Again
                </button>
                <Link
                  href={returnHref}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF7A1A] px-6 py-3 font-display text-sm font-extrabold text-[#181A2A] transition hover:brightness-105"
                >
                  {fromParam === "build" ? "Back to Blueprint" : fromParam === "learn" ? "Back to Roadmap" : "See Updated Map"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </section>
          ) : (
            <form
              onSubmit={handleTeach}
              className="rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 font-display text-xs font-extrabold">
                  <Sparkles className="h-3.5 w-3.5 text-[#B98EFF]" />
                  Explain this to Milo in your own everyday words
                </label>
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-[10px] font-bold text-[var(--ink-muted)] transition hover:border-[#FFC119] hover:text-[var(--ink-primary)]"
                >
                  <Lightbulb className="h-3 w-3 text-[#FFC119]" />
                  {showHint ? "Hide hint" : "Need a nudge?"}
                </button>
              </div>

              {showHint && (
                <div className="mb-3 rounded-xl border-2 border-[#FFC119]/70 bg-[var(--node-shaky-soft)] px-3.5 py-2.5 text-xs leading-relaxed">
                  {buildGentleHint(node.expectedPrinciple)}
                </div>
              )}

              <textarea
                rows={4}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="No textbook jargon needed—pretend you're explaining it to a friend..."
                className="w-full rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed outline-none focus:border-[#B98EFF]"
              />

              {error && (
                <p className="mt-2.5 text-xs font-semibold text-[var(--node-root)]">
                  {error}
                </p>
              )}

              <div className="mt-3 flex items-center justify-between gap-2">
                <MiloVoiceMic value={explanation} onChange={setExplanation} contextHint={`${session.diagnosis.subject} - ${node.label}: ${node.summary}`} disabled={loading} onError={setError} />
                <button
                  type="submit"
                  disabled={loading || !explanation.trim()}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF7A1A] px-6 py-2.5 font-display text-sm font-extrabold text-[#181A2A] transition hover:brightness-105 disabled:opacity-55"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Milo is trying it...
                    </>
                  ) : (
                    <>
                      Teach Milo
                      <Send className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

export default function TeachPage() {
  return (
    <AppShell subtitle="Teach Milo" accent="purple">
      <Suspense
        fallback={
          <div className="py-16 text-center font-mono text-xs text-[var(--ink-muted)]">
            Opening Milo&apos;s study room...
          </div>
        }
      >
        <TeachStudioInner />
      </Suspense>
    </AppShell>
  );
}
