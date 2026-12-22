import { NextResponse } from "next/server";
import { generateVisionJson } from "@/lib/aiRouter";
import { clip, fail, guard, LIMITS } from "@/lib/apiGuard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface VisionExtractResult {
  subject: string;
  problem: string;
  studentWork: string;
  visualNotes: string;
}

const SYSTEM_PROMPT = `You are a careful academic OCR and diagram reader for FeynMap.
Read the uploaded photo of a student's notebook, worksheet, whiteboard, or code screenshot and return STRICT JSON:
{
  "subject": "Short subject name (e.g., Math, Physics, Chemistry, Python, Biology)",
  "problem": "The exact printed or written question/prompt visible in the image (empty string if none)",
  "studentWork": "Faithful transcription of the student's written steps, equations, code, or answer—INCLUDING any mistakes exactly as written. If there is only a question with no student attempt yet, summarize what is shown so they can add their thought.",
  "visualNotes": "1 short sentence describing any drawn diagrams, arrows, graphs, circuits, or crossed-out steps (empty string if text-only)"
}

RULES:
- NEVER solve the problem or fix the student's mistakes; preserve their exact reasoning and errors verbatim.
- Write math clearly in readable plain text (e.g. x^2, dy/dx, sqrt(x), 3/4) so the student can edit it easily.
- Return ONLY valid JSON.`;

export const maxDuration = 60;

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(req: Request) {
  const blocked = guard(req, "vision", 15);
  if (blocked) return blocked;
  try {
    const body = (await req.json()) as {
      imageBase64?: string;
      mimeType?: string;
      gradeLevel?: string;
    };
    const base64 = clip(body.imageBase64, 3_200_001);
    const mimeType = clip(body.mimeType, 40) || "image/jpeg";
    const gradeLevel = clip(body.gradeLevel, LIMITS.short);

    if (!base64 || base64.length < 100) {
      return NextResponse.json({ error: "No image received." }, { status: 400 });
    }
    if (base64.length > 3_200_000) {
      return NextResponse.json({ error: "Image too large—please try a closer crop." }, { status: 413 });
    }

    if (!IMAGE_TYPES.has(mimeType) || !/^[A-Za-z0-9+/=]+$/.test(base64)) {
      return NextResponse.json({ error: "Please use a JPG, PNG or WebP photo." }, { status: 415 });
    }

    const userPrompt = gradeLevel
      ? `Student level: ${gradeLevel}. Transcribe the question, the student's exact work (preserving mistakes), and any diagram notes as JSON.`
      : `Transcribe the question, the student's exact work (preserving mistakes), and any diagram notes as JSON.`;

    const { data, model } = await generateVisionJson<VisionExtractResult>(
      SYSTEM_PROMPT,
      userPrompt,
      { base64, mimeType }
    );

    return NextResponse.json({
      subject: clip(data.subject, LIMITS.short),
      problem: clip(data.problem, LIMITS.text),
      studentWork: clip(data.studentWork, LIMITS.text),
      visualNotes: clip(data.visualNotes, LIMITS.node),
      modelUsed: model,
    });
  } catch (err) {
    return fail("vision", err, "Could not read that photo. Try a closer, brighter shot.");
  }
}
