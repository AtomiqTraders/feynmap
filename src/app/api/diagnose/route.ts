import { NextResponse } from "next/server";
import { generateStructuredJson } from "@/lib/aiRouter";
import { getPhetBySlug, matchPhetFromText, PHET_CATALOG } from "@/lib/phetCatalog";
import { DiagnosisResult } from "@/lib/types";

const PHET_SLUG_LIST = PHET_CATALOG.map((s) => `${s.slug} (${s.title})`).join(", ");

const SYSTEM_PROMPT = `You are FeynMap, a cognitive diagnostic engine for STEM and humanities learning.
Your job is NOT to hand over the final textbook answer. Instead, analyze a student's mistake or explanation, classify the exact underlying misconception, and trace it backwards into a 3-to-5 node Prerequisite Knowledge Graph (DAG).

LAB SELECTION RULE (PhET-FIRST):
You have access to verified PhET Colorado HTML5 simulations: [${PHET_SLUG_LIST}]
and 3 non-PhET custom labs: "chain-rule" (calculus nested derivatives), "recursion" (CS call stack), "bayes" (base-rate medical test).
- If the student's topic genuinely fits one of the PhET simulations above, set "recommendedPhetSlug" (and matching node "phetSlug") to that EXACT slug. ALWAYS prefer PhET over custom labs when both apply (e.g. use "projectile-motion" for projectile physics).
- Only use "sandboxType" ("chain-rule" | "recursion" | "bayes") when no PhET simulation fits.
- If the topic is qualitative, historical, literary, or does not match any simulation (e.g. poetry, history, forex), set both "recommendedPhetSlug" and "sandboxType" to null.

Return STRICT JSON matching this exact shape:
{
  "subject": "string",
  "targetConcept": "string (3-6 words)",
  "misconceptionTitle": "string (short clinical name of the misconception)",
  "misconceptionCategory": "Overgeneralization" | "Missing Prerequisite" | "Procedural Slip" | "Causal Confusion" | "Boundary Blindspot",
  "rootCauseNodeId": "string (must match the id of the single node with status 'root')",
  "diagnosisSummary": "string (2 crisp sentences explaining the mental model gap without spoiling the full solution)",
  "cognitiveLoadNote": "string (1 sentence coaching the learner on what single idea to isolate first)",
  "recommendedPhetSlug": "exact slug from the PhET list above OR null",
  "nodes": [
    {
      "id": "kebab-case-id",
      "label": "Short Concept Title (2-4 words)",
      "summary": "1 sentence definition of this concept",
      "status": "mastered" | "root" | "shaky",
      "level": 0,
      "misconception": "string or null if mastered",
      "miloBelief": "1 sentence in first-person showing how Milo (a confused novice student) currently misunderstands this node",
      "transferProblem": "A short, brand-new concrete mini-problem testing strictly this node's principle",
      "expectedPrinciple": "1 concise sentence stating the core principle required to pass the transferProblem",
      "videoQuery": "4-6 word focused YouTube tutorial search query for this exact concept",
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
      problem?: string;
      studentWork?: string;
    };

    const subject = body.subject?.trim() || "General";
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

    // Validate PhET slug or auto-detect via verified keyword matcher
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
      recommendedPhetSlug: validTopPhet,
      nodes: normalizedNodes,
      modelUsed: model,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Diagnosis failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
