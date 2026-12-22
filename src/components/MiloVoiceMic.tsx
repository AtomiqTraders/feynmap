"use client";
import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Square } from "lucide-react";
import { getSpeechCtor, stopMiloSpeech } from "@/lib/voice";

function pickAudioMime(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const list = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
  return list.find((m) => MediaRecorder.isTypeSupported(m)) || "";
}

function makeRecorder(stream: MediaStream, mime: string): MediaRecorder {
  const opts: MediaRecorderOptions = { audioBitsPerSecond: 32000 };
  if (mime) opts.mimeType = mime;
  try {
    return new MediaRecorder(stream, opts);
  } catch {
    return mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
  }
}

export function MiloVoiceMic({
  value,
  onChange,
  contextHint,
  disabled,
  onError,
}: {
  value: string;
  onChange: (next: string) => void;
  contextHint?: string;
  disabled?: boolean;
  onError?: (msg: string) => void;
}) {
  const [mode, setMode] = useState<"idle" | "recording" | "listening" | "transcribing">("idle");
  const [secs, setSecs] = useState(0);
  const baseRef = useRef("");
  const secsRef = useRef(0);
  const preferBrowserRef = useRef(false);
  const recRef = useRef<{ stop: () => void } | null>(null);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const goneRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = () => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  };

  useEffect(() => {
    goneRef.current = false;
    return () => {
      goneRef.current = true;
      clearTimer();
      try { recRef.current?.stop(); } catch {}
      try { mediaRef.current?.stop(); } catch {}
    };
  }, []);

  const startBrowserFallback = () => {
    const Ctor = getSpeechCtor();
    if (!Ctor) { onError?.("Voice input unavailable on this browser—typing still works."); return; }
    try {
      const rec = new Ctor();
      rec.lang = navigator.language || "en-IN";
      rec.continuous = false;
      rec.interimResults = true;
      rec.onresult = (e) => {
        let out = "";
        for (let i = 0; i < e.results.length; i++) out += e.results[i][0].transcript;
        const clean = out.trim();
        onChange(baseRef.current ? `${baseRef.current} ${clean}` : clean);
      };
      rec.onerror = () => setMode("idle");
      rec.onend = () => setMode("idle");
      recRef.current = rec;
      rec.start();
      setMode("listening");
    } catch {
      onError?.("Could not start microphone—check permissions or type below.");
      setMode("idle");
    }
  };

  const startCloudStt = async () => {
    if (
      preferBrowserRef.current ||
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      startBrowserFallback();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      if (goneRef.current) { stream.getTracks().forEach((t) => t.stop()); return; }
      const chosenMime = pickAudioMime();
      const mr = makeRecorder(stream, chosenMime);
      chunksRef.current = [];
      mediaRef.current = mr;

      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = async () => {
        clearTimer();
        stream.getTracks().forEach((t) => t.stop());
        // Left the page mid-recording: drop the clip, never upload it.
        if (goneRef.current) return;
        const finalMime = mr.mimeType || chosenMime || "audio/webm";
        const ext = finalMime.includes("mp4") ? "m4a" : finalMime.includes("ogg") ? "ogg" : "webm";
        const blob = new Blob(chunksRef.current, { type: finalMime });
        if (blob.size < 600) { setMode("idle"); return; }

        setMode("transcribing");
        try {
          const fd = new FormData();
          fd.append("file", blob, `speech.${ext}`);
          fd.append("mimeType", finalMime);
          if (contextHint) fd.append("prompt", contextHint);
          const res = await fetch("/api/stt", { method: "POST", body: fd });
          const json = (await res.json()) as { text?: string; error?: string };
          if (!res.ok) throw new Error(json.error || "STT unavailable");
          const spoken = (json.text || "").trim();
          if (spoken) onChange(baseRef.current ? `${baseRef.current} ${spoken}` : spoken);
        } catch {
          if (getSpeechCtor()) {
            preferBrowserRef.current = true;
            onError?.("Switched to built-in browser mic—tap Speak again or type.");
          } else {
            onError?.("Voice server busy—please tap Speak again or type.");
          }
        } finally {
          setMode("idle");
        }
      };

      mr.start(250);
      secsRef.current = 0;
      setSecs(0);
      clearTimer();
      timerRef.current = setInterval(() => {
        secsRef.current += 1;
        setSecs(secsRef.current);
        if (secsRef.current >= 60) mr.stop();
      }, 1000);
      setMode("recording");
    } catch {
      startBrowserFallback();
    }
  };

  const toggle = () => {
    stopMiloSpeech();
    if (mode === "recording") { mediaRef.current?.stop(); return; }
    if (mode === "listening") { recRef.current?.stop(); setMode("idle"); return; }
    baseRef.current = value.trim();
    void startCloudStt();
  };

  const active = mode === "recording" || mode === "listening";
  const clock = `0:${String(secs).padStart(2, "0")}`;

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
        <><Square className="h-3 w-3 fill-current" /> Stop {mode === "recording" ? clock : ""}</>
      ) : (
        <><Mic className="h-3.5 w-3.5 text-[#B98EFF]" /> Speak</>
      )}
    </button>
  );
}
