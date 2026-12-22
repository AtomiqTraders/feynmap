import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { fail, guard } from "@/lib/apiGuard";
import { GEMINI_CASCADE } from "@/lib/aiRouter";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function normalizeAudio(rawMime: string): { mime: string; ext: string } {
  const base = (rawMime || "").split(";")[0].trim().toLowerCase();
  if (base.includes("mp4") || base.includes("m4a")) return { mime: "audio/mp4", ext: "m4a" };
  if (base.includes("ogg")) return { mime: "audio/ogg", ext: "ogg" };
  if (base.includes("wav")) return { mime: "audio/wav", ext: "wav" };
  if (base.includes("mpeg") || base.includes("mp3")) return { mime: "audio/mpeg", ext: "mp3" };
  return { mime: "audio/webm", ext: "webm" };
}

async function runGroqWhisper(buf: Buffer, mime: string, ext: string, hint: string): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) throw new Error("GROQ_API_KEY missing");

  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 12000);
  try {
    const fd = new FormData();
    fd.append("file", new Blob([new Uint8Array(buf)], { type: mime }), `milo.${ext}`);
    fd.append("model", "whisper-large-v3-turbo");
    fd.append("language", "en");
    fd.append("temperature", "0");
    fd.append("response_format", "json");
    if (hint) fd.append("prompt", `Student explaining: ${hint}`);

    const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      signal: ac.signal,
      headers: { Authorization: `Bearer ${apiKey}` },
      body: fd,
    });
    if (!res.ok) throw new Error(`Groq HTTP ${res.status}`);
    const json = (await res.json()) as { text?: string };
    const text = (json.text || "").trim();
    if (!text) throw new Error("Empty Whisper transcript");
    return text;
  } finally {
    clearTimeout(timer);
  }
}

async function runGeminiAudio(buf: Buffer, mime: string, hint: string): Promise<{ text: string; model: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error("GEMINI_API_KEY missing");

  const ai = new GoogleGenAI({ apiKey });
  const b64 = buf.toString("base64");
  const prompt = `Transcribe the spoken English verbatim. Output ONLY the plain transcript with normal punctuation, no labels or commentary.${hint ? ` Topic vocabulary: ${hint}` : ""}`;
  let lastErr = "Gemini audio failed";

  for (const model of GEMINI_CASCADE) {
    try {
      const res = await ai.models.generateContent({
        model,
        contents: [{ inlineData: { mimeType: mime, data: b64 } }, prompt],
        config: { temperature: 0, abortSignal: AbortSignal.timeout(15000) },
      });
      const text = (res.text || "").trim();
      if (text) return { text, model: `gemini:${model}` };
    } catch (err) {
      lastErr = err instanceof Error ? err.message : String(err);
    }
  }
  throw new Error(lastErr);
}

export const maxDuration = 60;

export async function POST(req: Request) {
  const blocked = guard(req, "stt", 25);
  if (blocked) return blocked;
  try {
    const form = await req.formData();
    const file = form.get("file");
    const hint = String(form.get("prompt") || "").trim().slice(0, 220);
    const clientMime = String(form.get("mimeType") || "");
    if (!(file instanceof Blob)) {
      return NextResponse.json({ error: "Audio clip required" }, { status: 400 });
    }

    const buf = Buffer.from(await file.arrayBuffer());
    if (buf.byteLength < 600) {
      return NextResponse.json({ error: "Speak for at least 1 second." }, { status: 400 });
    }
    if (buf.byteLength > 4 * 1024 * 1024) {
      return NextResponse.json({ error: "Clip too large—keep it under 60 seconds." }, { status: 413 });
    }

    const { mime, ext } = normalizeAudio(file.type || clientMime);
    try {
      const text = await runGroqWhisper(buf, mime, ext, hint);
      return NextResponse.json({ text, engine: "groq:whisper-large-v3-turbo" });
    } catch {
      const g = await runGeminiAudio(buf, mime, hint);
      return NextResponse.json({ text: g.text, engine: g.model });
    }
  } catch (err) {
    return fail("stt", err, "Could not transcribe that clip.");
  }
}
