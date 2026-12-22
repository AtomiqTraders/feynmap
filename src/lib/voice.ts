let audioCtx: AudioContext | null = null;
let activeSource: AudioBufferSourceNode | null = null;
let activeAbort: AbortController | null = null;

export function stopMiloSpeech(): void {
  if (activeAbort) { activeAbort.abort(); activeAbort = null; }
  if (activeSource) {
    try { activeSource.stop(); activeSource.disconnect(); } catch {}
    activeSource = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try { window.speechSynthesis.cancel(); } catch {}
  }
}

export async function speakAsMilo(
  text: string,
  onState?: (s: "loading" | "playing" | "idle") => void
): Promise<void> {
  stopMiloSpeech();
  const clean = text.trim();
  if (!clean || typeof window === "undefined") return;

  const ac = new AbortController();
  activeAbort = ac;
  onState?.("loading");

  try {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: clean }),
      signal: ac.signal,
    });
    if (!res.ok) throw new Error("Edge TTS unavailable");
    const arr = await res.arrayBuffer();
    if (ac.signal.aborted) { onState?.("idle"); return; }

    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") await audioCtx.resume();

    const decoded = await audioCtx.decodeAudioData(arr.slice(0));
    if (ac.signal.aborted) { onState?.("idle"); return; }

    const src = audioCtx.createBufferSource();
    src.buffer = decoded;
    src.connect(audioCtx.destination);
    activeSource = src;
    onState?.("playing");
    src.onended = () => {
      if (activeSource === src) activeSource = null;
      onState?.("idle");
    };
    src.start(0);
  } catch {
    if (ac.signal.aborted) { onState?.("idle"); return; }
    if ("speechSynthesis" in window) {
      const u = new SpeechSynthesisUtterance(clean.slice(0, 500));
      u.rate = 1.03;
      u.onstart = () => onState?.("playing");
      u.onend = () => onState?.("idle");
      u.onerror = () => onState?.("idle");
      window.speechSynthesis.speak(u);
    } else {
      onState?.("idle");
    }
  }
}

export type BrowserSpeechCtor = new () => {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export function getSpeechCtor(): BrowserSpeechCtor | null {
  if (typeof window === "undefined") return null;
  const ua = navigator.userAgent || "";
  if (/CriOS|FxiOS/i.test(ua)) return null;
  const w = window as unknown as {
    SpeechRecognition?: BrowserSpeechCtor;
    webkitSpeechRecognition?: BrowserSpeechCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}
