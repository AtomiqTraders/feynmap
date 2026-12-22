import { NextResponse } from "next/server";
import { EdgeTTS } from "@andresaya/edge-tts";
import { clip, fail, guard } from "@/lib/apiGuard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function cleanSpeech(s: string): string {
  return s
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[*_#>-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 550);
}

export const maxDuration = 30;

export async function POST(req: Request) {
  const blocked = guard(req, "tts", 40);
  if (blocked) return blocked;
  try {
    const body = (await req.json()) as { text?: string };
    const text = cleanSpeech(clip(body.text, 4000));
    if (!text) return NextResponse.json({ error: "No text" }, { status: 400 });

    const tts = new EdgeTTS();
    await tts.synthesize(text, "en-US-AndrewMultilingualNeural", {
      rate: "+4%",
      outputFormat: "audio-24khz-96kbitrate-mono-mp3",
      timeout: 12000,
    });
    const buf = tts.toBuffer();
    return new Response(new Uint8Array(buf), {
      status: 200,
      headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" },
    });
  } catch (err) {
    return fail("tts", err, "Voice is unavailable right now.");
  }
}
