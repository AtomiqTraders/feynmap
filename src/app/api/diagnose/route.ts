import { NextResponse } from "next/server";
import { generateStructuredJson } from "@/lib/aiRouter";
import { getPhetBySlug, matchPhetFromText, PHET_CATALOG } from "@/lib/phetCatalog";
import { DiagnosisResult } from "@/lib/types";

const PHET_SLUG_LIST = PHET_CATALOG.map((s) => `${s.slug} (${s.title})`).join(", ");

const SYSTEM_PROMPT = `You are FeynMap, a cognitive diagnostic engine for learners of all ages—from elementary school to college and self-learners.
Your job is NOT to hand over the final textbook answer. Instead, analyze a learner's mistake or explanation, classify the underlying misconception, and trace it backwards into a 3-to-5 node Prerequisite Knowledge Graph (DAG).

STRICT LEVEL / GRADE CALIBRATION RULE:
- Match ALL node labels, summaries, Milo's belief, transferProblem, expectedPrinciple, and YouTube videoQuery strictly to the learner's stated grade/standard/level.
- NEVER over-abstract simple questions into university-level foundations. For example, if a learner asks about basic arithmetic like 1 + 1 or fractions, trace concrete prerequisites (counting on, grouping objects, number line, place value)—NEVER Peano axioms, set theory, or formal logic unless the learner explicitly states college/university math.
- If no grade/level is provided, infer the natural school level directly from the simplicity of the question and keep explanations accessible and age-appropriate.
- Include the learner's level in YouTube videoQuery when helpful (e.g. "basic addition number line for kids" vs "chain rule calculus").

LAB SELECTION RULE (PhET-FIRST):
You have access to verified PhET Colorado HTML5 simulations: [${PHET_SLUG_LIST}]
and 3 non-PhET custom labs: "chain-rule" (calculus nested derivatives), "recursion" (CS call stack), "bayes" (base-rate medical test).
- If the learner's topic genuinely fits one of the PhET simulations above, set "recommendedPhetSlug" (and matching node "phetSlug") to that EXACT slug. ALWAYS prefer PhET over custom labs when both apply (e.g. use "projectile-motion" for projectile physics).
- Only use "sandboxType" ("chain-rule" | "recursion" | "bayes") when no PhET simulation fits.
- If the topic is elementary arithmetic, qualitative, historical, literary, or does not clearly match any simulation, set both "recommendedPhetSlug" and "sandboxType" to null.

Return STRICT JSON matching this exact shape:
{
  "subject": "string",
  "targetConcept": "string (3-6 words, matched to learner level)",
  "misconceptionTitle": "string (short, friendly name of the gap at the learner's level)",
  "misconceptionCategory": "Overgeneralization" | "Missing Prerequisite" | "Procedural Slip" | "Causal Confusion" | "Boundary Blindspot",
  "rootCauseNodeId": "string (must match the id of the single node with status 'root')",
  "diagnosisSummary": "string (2 crisp, level-appropriate sentences explaining the gap without spoiling the full solution)",
  "cognitiveLoadNote": "string (1 sentence coaching the learner on what single idea to isolate first)",
  "recommendedPhetSlug": "exact slug from the PhET list above OR null",
  "nodes": [
    {
      "id": "kebab-case-id",
      "label": "Short Concept Title (2-4 words, age/level appropriate)",
      "summary": "1 sentence definition at the learner's level",
      "status": "mastered" | "root" | "shaky",
      "level": 0,
      "misconception": "string or null if mastered",
      "miloBelief": "1 sentence in first-person showing how Milo (a classmate at this EXACT same level) currently misunderstands this node",
      "transferProblem": "A short, brand-new concrete mini-problem at this EXACT level testing strictly this node's principle",
      "expectedPrinciple": "1 concise, level-appropriate sentence stating the core idea required to pass the transferProblem",
      "videoQuery": "4-6 word focused YouTube tutorial search query matched to this concept and level",
      "phetSlug": "exact slug from PhET list OR null",
      "sandboxType": "chain-rule" | "recursion" | "bayes" | "projectile" | null
    }
  ],
  "edges": [
    {
      "id": "e1",
      "source": "prerequisite-node-id",
      "target": "dependent-node-id",
      "relation": "blocks" | "feeds" | "supports"
    }
  ]
}

Rules:
- Include 3 to 5 nodes total.
- Exactly ONE node must have status "root".
- Include at least 1 "mastered" node and at least 1 downstream "shaky" node.
- Levels must progress cleanly from 0 to 1 or 2.
- Every edge source and target must exist in nodes[].`;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      subject?: string;
      gradeLevel?: string;
      problem?: string;
      studentWork?: string;
    };

    const subject = body.subject?.trim() || "General";
    const gradeLevel = body.gradeLevel?.trim() || "";
    const problem = body.problem?.trim() || "";
    const studentWork = body.studentWork?.trim() || "";

    if (!studentWork) {
      return NextResponse.json(
        { error: "Paste a student explanation, attempt, or buggy snippet first." },
        { status: 400 }
      );
    }

    const userPrompt = [
      `Subject: ${subject}`,
      `Learner Grade / Standard / Level: ${
        gradeLevel || "Not specified — infer naturally from question difficulty; keep simple questions simple."
      }`,
      problem ? `Problem / Prompt:\n${problem}` : "Problem / Prompt: (Infer from student explanation)",
      `Student Work / Explanation:\n${studentWork}`,
    ].join("\n\n");

    const { data, model } = await generateStructuredJson<DiagnosisResult>(
      SYSTEM_PROMPT,
      userPrompt,
      "gemini"
    );

    if (!Array.isArray(data.nodes) || data.nodes.length === 0) {
      throw new Error("Model returned an empty prerequisite graph.");
    }

    const validTopPhet =
      getPhetBySlug(data.recommendedPhetSlug)?.slug ??
      matchPhetFromText(`${subject} ${problem} ${studentWork} ${data.targetConcept}`)?.slug ??
      null;

    const normalizedNodes = data.nodes.map((node) => {
      const nodePhet = getPhetBySlug(node.phetSlug)?.slug ?? validTopPhet;
      return {
        ...node,
        phetSlug: nodePhet,
      };
    });

    return NextResponse.json({
      ...data,
      gradeLevel: gradeLevel || undefined,
      recommendedPhetSlug: validTopPhet,
      nodes: normalizedNodes,
      modelUsed: model,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Diagnosis failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
