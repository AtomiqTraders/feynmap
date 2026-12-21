"use client";
import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Square } from "lucide-react";
import { getSpeechCtor, stopMiloSpeech } from "@/lib/voice";

export function MiloVoiceMic({
  value,
  onChange,
  disabled,
  onError,
}: {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
  onError?: (msg: string) => void;
}) {
  const [mode, setMode] = useState<"idle" | "listening" | "recording" | "transcribing">("idle");
  const baseRef = useRef("");
  const recRef = useRef<{ stop: () => void } | null>(null);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => () => {
    try { recRef.current?.stop(); } catch {}
    try { mediaRef.current?.stop(); } catch {}
  }, []);

  const startWhisper = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRef.current = mr;
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setMode("transcribing");
        try {
          const blob = new Blob(chunksRef.current, { type: mr.mimeType || "audio/webm" });
          const fd = new FormData();
          fd.append("file", blob, "speech.webm");
          const res = await fetch("/api/stt", { method: "POST", body: fd });
          const json = (await res.json()) as { text?: string; error?: string };
          if (!res.ok) throw new Error(json.error || "Transcription failed");
          const spoken = (json.text || "").trim();
          if (spoken) onChange(baseRef.current ? `${baseRef.current} ${spoken}` : spoken);
        } catch (err) {
          onError?.(err instanceof Error ? err.message : "Could not transcribe audio.");
        } finally { setMode("idle"); }
      };
      mr.start();
      setMode("recording");
    } catch {
      onError?.("Microphone access blocked. Check browser mic permissions.");
      setMode("idle");
    }
  };

  const toggle = () => {
    stopMiloSpeech();
    if (mode === "listening") { recRef.current?.stop(); setMode("idle"); return; }
    if (mode === "recording") { mediaRef.current?.stop(); return; }

    baseRef.current = value.trim();
    const Ctor = getSpeechCtor();
    if (!Ctor) { void startWhisper(); return; }

    try {
      const rec = new Ctor();
      rec.lang = "en-US";
      rec.continuous = false;
      rec.interimResults = true;
      rec.onresult = (e) => {
        let out = "";
        for (let i = 0; i < e.results.length; i++) out += e.results[i][0].transcript;
        const clean = out.trim();
        onChange(baseRef.current ? `${baseRef.current} ${clean}` : clean);
      };
      rec.onerror = (e) => {
        setMode("idle");
        if (e.error === "service-not-allowed") { void startWhisper(); }
        else if (e.error !== "no-speech" && e.error !== "aborted") {
          onError?.("Mic permission or speech error—try typing or allow mic access.");
        }
      };
      rec.onend = () => setMode("idle");
      recRef.current = rec;
      rec.start();
      setMode("listening");
    } catch { void startWhisper(); }
  };

  const active = mode === "listening" || mode === "recording";
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={disabled || mode === "transcribing"}
      className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-2 font-display text-xs font-extrabold transition ${
        active
          ? "border-[#D95338] bg-[#D95338] text-white"
          : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:border-[#B98EFF]"
      } disabled:opacity-55`}
    >
      {mode === "transcribing" ? (
        <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Transcribing...</>
      ) : active ? (
        <><Square className="h-3 w-3 fill-current" /> Stop</>
      ) : (
        <><Mic className="h-3.5 w-3.5 text-[#B98EFF]" /> Speak</>
      )}
    </button>
  );
}
