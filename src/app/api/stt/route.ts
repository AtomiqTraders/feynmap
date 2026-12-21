import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GROQ_API_KEY?.trim();
    if (!apiKey) return NextResponse.json({ error: "GROQ_API_KEY missing" }, { status: 500 });

    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof Blob)) {
      return NextResponse.json({ error: "Audio clip required" }, { status: 400 });
    }

    const ext = file.type.includes("mp4") ? "mp4" : file.type.includes("ogg") ? "ogg" : "webm";
    const fd = new FormData();
    fd.append("file", file, `milo-mic.${ext}`);
    fd.append("model", "whisper-large-v3-turbo");
    fd.append("response_format", "json");

    const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: fd,
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: `Whisper HTTP ${res.status}: ${(await res.text()).slice(0, 120)}` },
        { status: 502 }
      );
    }
    const json = (await res.json()) as { text?: string };
    return NextResponse.json({ text: (json.text || "").trim() });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "STT failed" },
      { status: 500 }
    );
  }
}
