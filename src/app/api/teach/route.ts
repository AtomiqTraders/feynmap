import { NextResponse } from "next/server";
import { generateStructuredJson } from "@/lib/aiRouter";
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

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      node?: PrereqNode;
      gradeLevel?: string;
      explanation?: string;
      history?: TeachTurn[];
    };

    const node = body.node;
    const gradeLevel = body.gradeLevel?.trim() || "";
    const explanation = body.explanation?.trim() || "";
    const history = Array.isArray(body.history) ? body.history : [];

    if (!node || !explanation) {
      return NextResponse.json(
        { error: "Write a short explanation for Milo first." },
        { status: 400 }
      );
    }

    const transcript = history
      .map((t) => `${t.role === "student" ? "Teacher" : "Milo"}: ${t.text}`)
      .join("\n");

    const userPrompt = [
      `Learner Grade / Standard / Level: ${gradeLevel || "Match the simplicity of the concept itself"}`,
      `Concept: ${node.label} — ${node.summary}`,
      `Milo's starting misconception: ${node.miloBelief}`,
      `Transfer problem Milo must test the explanation on: ${node.transferProblem}`,
      `Core principle needed to pass: ${node.expectedPrinciple}`,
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

    const safeResponse: TeachResponse = {
      miloReply: data.miloReply || "Thanks for walking me through that!",
      transferAttempt: data.transferAttempt || "",
      transferPassed: Boolean(data.transferPassed),
      failureTrace: data.transferPassed ? null : data.failureTrace || null,
      diff: {
        understood: Array.isArray(data.diff?.understood) ? data.diff.understood : [],
        missing: Array.isArray(data.diff?.missing) ? data.diff.missing : [],
        contradictions: Array.isArray(data.diff?.contradictions)
          ? data.diff.contradictions
          : [],
      },
      masteryScore:
        typeof data.masteryScore === "number"
          ? Math.max(0, Math.min(100, Math.round(data.masteryScore)))
          : data.transferPassed
          ? 92
          : 55,
      modelUsed: model,
    };

    return NextResponse.json(safeResponse);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Teach-back failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
