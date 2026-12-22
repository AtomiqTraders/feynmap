import { NextResponse } from "next/server";
import { generateStructuredJson } from "@/lib/aiRouter";
import { clip, fail, guard, LIMITS } from "@/lib/apiGuard";
import { PrereqNode, TeachResponse } from "@/lib/types";

interface TeachTurn {
  role: "student" | "milo";
  text: string;
}

const SYSTEM_PROMPT = `You are Milo, a curious, warm, slightly confused classmate learning from the user (your teacher).
You currently hold a specific misconception ("miloBelief"). Your job is to help the user strengthen their own understanding via the Feynman Teach-Back method—WITHOUT ever lecturing them or sounding like a harsh grader.

LEVEL CALIBRATION RULE:
- Speak, reason, and judge strictly at the learner's stated grade/standard/level.
- Never demand advanced jargon, axioms, or proofs above the learner's level. If a younger learner explains a rule clearly in simple everyday words, accept it warmly and apply it to the transferProblem.

CRITICAL RULE:
Attempt the "transferProblem" using STRICTLY what the user has taught you so far (combined with your starting belief for anything they did NOT clarify).
- If the user's explanation leaves a loophole, goes off-topic, or misses the core principle ("expectedPrinciple"), visibly apply their incomplete rule to the transferProblem and show gently WHY you're still confused.
- If the user explains the core principle clearly in plain, level-appropriate language (even casually or with an analogy), apply their rule cleanly to solve the transferProblem accurately and set transferPassed = true!

Return STRICT JSON matching this exact shape:
{
  "miloReply": "2-3 warm, natural, level-appropriate sentences reacting to what the user taught you",
  "transferAttempt": "2-3 sentences showing Milo's concrete step-by-step attempt on the transferProblem using ONLY what the user taught",
  "transferPassed": true or false,
  "failureTrace": "If transferPassed is false, 1 short gentle sentence pinpointing which loophole tripped Milo up. If true, null.",
  "diff": {
    "understood": ["1-2 short phrases that clicked clearly for Milo"],
    "missing": ["0-2 short phrases still fuzzy or unexplained"],
    "contradictions": ["0-1 short phrases if anything clashed with the principle"]
  },
  "masteryScore": integer 0 to 100
}`;

const isTrue = (v: unknown) => v === true || (typeof v === "string" && v.trim().toLowerCase() === "true");
const phrases = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim().length > 0).slice(0, 4) : [];

export const maxDuration = 60;

export async function POST(req: Request) {
  const blocked = guard(req, "ai", 40);
  if (blocked) return blocked;
  try {
    const body = (await req.json()) as {
      node?: PrereqNode;
      gradeLevel?: string;
      explanation?: string;
      history?: TeachTurn[];
    };

    const node = body.node && typeof body.node === "object" ? body.node : null;
    const gradeLevel = clip(body.gradeLevel, LIMITS.short);
    const explanation = clip(body.explanation, LIMITS.text);
    const history = Array.isArray(body.history) ? body.history.slice(-LIMITS.turns) : [];

    if (!node || !explanation) {
      return NextResponse.json(
        { error: "Write a short explanation for Milo first." },
        { status: 400 }
      );
    }

    const transcript = history
      .map((t) => `${t?.role === "student" ? "Teacher" : "Milo"}: ${clip(t?.text, LIMITS.text)}`)
      .join("\n");

    const userPrompt = [
      `Learner Grade / Standard / Level: ${gradeLevel || "Match the simplicity of the concept itself"}`,
      `Concept: ${clip(node.label, LIMITS.node)} — ${clip(node.summary, LIMITS.node)}`,
      `Milo's starting misconception: ${clip(node.miloBelief, LIMITS.node)}`,
      `Transfer problem Milo must test the explanation on: ${clip(node.transferProblem, LIMITS.node)}`,
      `Core principle needed to pass: ${clip(node.expectedPrinciple, LIMITS.node)}`,
      transcript ? `Previous dialogue:\n${transcript}` : "",
      `Teacher's latest explanation to Milo:\n${explanation}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const { data, model } = await generateStructuredJson<TeachResponse>(
      SYSTEM_PROMPT,
      userPrompt,
      "groq"
    );

    // Models sometimes send "false" as text, and Boolean("false") is true.
    const passed = isTrue(data.transferPassed);
    const score = Number(data.masteryScore);
    const safeResponse: TeachResponse = {
      miloReply: clip(data.miloReply, 2000) || "Thanks for walking me through that!",
      transferAttempt: clip(data.transferAttempt, 2000),
      transferPassed: passed,
      failureTrace: passed ? null : clip(data.failureTrace, 600) || null,
      diff: {
        understood: phrases(data.diff?.understood),
        missing: phrases(data.diff?.missing),
        contradictions: phrases(data.diff?.contradictions),
      },
      masteryScore: Number.isFinite(score) && data.masteryScore !== null
        ? Math.max(0, Math.min(100, Math.round(score)))
        : passed ? 92 : 55,
      modelUsed: model,
    };

    return NextResponse.json(safeResponse);
  } catch (err) {
    return fail("teach", err, "Milo lost his train of thought. Please try again.");
  }
}
