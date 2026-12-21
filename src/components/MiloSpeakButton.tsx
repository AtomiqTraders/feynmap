"use client";
import { useState } from "react";
import { Loader2, Square, Volume2, VolumeX } from "lucide-react";
import { speakAsMilo, stopMiloSpeech } from "@/lib/voice";

export function MiloSpeakButton({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "loading" | "playing">("idle");
  const toggle = () => {
    if (state !== "idle") { stopMiloSpeech(); setState("idle"); return; }
    void speakAsMilo(text, setState);
  };
  return (
    <button
      type="button"
      onClick={toggle}
      className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--ink-muted)] transition hover:border-[#B98EFF] hover:text-[var(--ink-primary)]"
    >
      {state === "loading" ? (
        <><Loader2 className="h-3 w-3 animate-spin" /> Loading</>
      ) : state === "playing" ? (
        <><Square className="h-2.5 w-2.5 fill-current text-[#B98EFF]" /> Stop</>
      ) : (
        <><Volume2 className="h-3 w-3 text-[#B98EFF]" /> Listen</>
      )}
    </button>
  );
}

export function MiloVoiceToggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 font-mono text-[10px] font-bold transition ${
        enabled
          ? "border-[#B98EFF] bg-[#B98EFF]/20 text-[var(--ink-primary)]"
          : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)]"
      }`}
    >
      {enabled ? <Volume2 className="h-3 w-3 text-[#8B5CF6]" /> : <VolumeX className="h-3 w-3" />}
      Voice {enabled ? "On" : "Off"}
    </button>
  );
}
