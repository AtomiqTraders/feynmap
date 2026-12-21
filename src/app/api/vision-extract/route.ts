import { NextResponse } from "next/server";
import { generateVisionJson } from "@/lib/aiRouter";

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

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      imageBase64?: string;
      mimeType?: string;
      gradeLevel?: string;
    };
    const base64 = (body.imageBase64 || "").trim();
    const mimeType = (body.mimeType || "image/jpeg").trim();
    const gradeLevel = (body.gradeLevel || "").trim();

    if (!base64 || base64.length < 100) {
      return NextResponse.json({ error: "No image received." }, { status: 400 });
    }
    if (base64.length > 3_200_000) {
      return NextResponse.json({ error: "Image too large—please try a closer crop." }, { status: 413 });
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
      subject: (data.subject || "").trim(),
      problem: (data.problem || "").trim(),
      studentWork: (data.studentWork || "").trim(),
      visualNotes: (data.visualNotes || "").trim(),
      modelUsed: model,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not read photo." },
      { status: 502 }
    );
  }
}
