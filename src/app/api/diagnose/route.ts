import { NextResponse } from "next/server";
import { generateJsonWithCascade } from "@/lib/gemini";
import { DiagnosisResult } from "@/lib/types";

const SYSTEM_PROMPT = `You are FeynMap, a cognitive diagnostic engine for STEM and humanities learning.
Your job is NOT to hand over the final textbook answer. Instead, analyze a student's mistake or explanation, classify the exact underlying misconception, and trace it backwards into a 3-to-5 node Prerequisite Knowledge Graph (DAG).

Return STRICT JSON matching this exact shape:
{
  "subject": "string",
  "targetConcept": "string (3-6 words)",
  "misconceptionTitle": "string (short clinical name of the misconception)",
  "misconceptionCategory": "Overgeneralization" | "Missing Prerequisite" | "Procedural Slip" | "Causal Confusion" | "Boundary Blindspot",
  "rootCauseNodeId": "string (must match the id of the single node with status 'root')",
  "diagnosisSummary": "string (2 crisp sentences explaining the mental model gap without spoiling the full solution)",
  "cognitiveLoadNote": "string (1 sentence coaching the learner on what single idea to isolate first)",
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
      "videoQuery": "4-6 word focused YouTube tutorial search query for this exact concept"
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
- Exactly ONE node must have status "root" (the deepest upstream prerequisite causing the error, typically level 0 or 1).
- Include at least 1 "mastered" node (something the student DID get right, to build confidence) and at least 1 downstream "shaky" node blocked by the root.
- Levels must progress cleanly from 0 (foundations) to 1 or 2 (target concept).
- Every edge source and target must exist in nodes[].`;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      subject?: string;
      problem?: string;
      studentWork?: string;
    };

    const subject = body.subject?.trim() || "General STEM";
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

    const { data, model } = await generateJsonWithCascade<DiagnosisResult>(
      SYSTEM_PROMPT,
      userPrompt
    );

    if (!Array.isArray(data.nodes) || data.nodes.length === 0) {
      throw new Error("Model returned an empty prerequisite graph.");
    }

    return NextResponse.json({ ...data, modelUsed: model });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Diagnosis failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
