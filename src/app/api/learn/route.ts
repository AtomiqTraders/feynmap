import { NextResponse } from "next/server";
import { generateStructuredJson } from "@/lib/aiRouter";
import { clip, fail, guard, LIMITS } from "@/lib/apiGuard";
import { getPhetBySlug, matchPhetFromText, PHET_CATALOG } from "@/lib/phetCatalog";
import { LearnMode, LearnRoadmap, LearnStage, LearnStep } from "@/lib/learn";

const PHET_LIST = PHET_CATALOG.map((s) => `${s.slug} (${s.title})`).join(", ");
const STAGES: LearnStage[] = ["Basic", "Intermediate", "Advanced", "Master"];
const SANDBOXES = new Set(["chain-rule", "recursion", "bayes", "projectile"]);

interface RawLearn {
  overview: string;
  approachStrategy: string;
  recommendedPhetSlug?: string | null;
  steps: Array<Partial<LearnStep> & { label?: string }>;
}

const SYSTEM_PROMPT = `You are FeynMap's Learning Roadmap Architect.
Given ANY topic and mode ("self-learner" or "school"), generate a step-by-step Learning Map with approach tips, direct YouTube tutorial queries, and a Feynman Teach-Back test (Milo) after EVERY topic.

RULES:
- If mode is "self-learner": return 6 to 8 steps progressing from Basic -> Intermediate -> Advanced -> Master. Practical, builder-friendly, zero fluff.
- If mode is "school": return 4 to 6 steps strictly calibrated to the stated class/standard and depth. Never overcomplicate basics.
- Available PhET slugs: [${PHET_LIST}]. Custom sandboxes: "chain-rule", "recursion", "bayes", "projectile". Only attach if genuinely relevant; otherwise null.

Return STRICT JSON:
{
  "overview": "2 crisp sentences explaining the big picture",
  "approachStrategy": "1 practical sentence on how to approach this topic",
  "recommendedPhetSlug": "exact PhET slug or null",
  "steps": [
    {
      "id": "kebab-case-id",
      "label": "Short Topic Title (2-5 words)",
      "stage": "Basic" | "Intermediate" | "Advanced" | "Master",
      "estimatedTime": "e.g., 20 min",
      "summary": "1-2 clear sentences on what this step unlocks",
      "howToApproach": "1-2 concrete sentences on how to approach this step",
      "practiceTask": "1 short hands-on exercise",
      "prerequisites": ["previous-step-id"],
      "misconception": "Top beginner misconception",
      "miloBelief": "1 first-person sentence showing Milo's misconception at this level",
      "transferProblem": "Short fresh test problem for Milo",
      "expectedPrinciple": "Core principle required to pass Milo's test",
      "videoQuery": "4-7 word focused YouTube tutorial query",
      "phetSlug": "exact PhET slug or null",
      "sandboxType": "chain-rule" | "recursion" | "bayes" | "projectile" | null
    }
  ]
}`;

const makeId = (p: string, s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return `${p}-${h.toString(36)}-${Date.now().toString(36).slice(-4)}`;
};

export const maxDuration = 60;

export async function POST(req: Request) {
  const blocked = guard(req, "ai", 40);
  if (blocked) return blocked;
  try {
    const body = (await req.json()) as {
      topic?: string;
      mode?: LearnMode;
      gradeLevel?: string;
      targetDepth?: string;
    };

    const topic = clip(body.topic, LIMITS.topic);
    const mode: LearnMode = body.mode === "school" ? "school" : "self-learner";
    const gradeLevel = clip(body.gradeLevel, LIMITS.short);
    const targetDepth = clip(body.targetDepth, LIMITS.short);

    if (!topic) {
      return NextResponse.json({ error: "Enter a topic first." }, { status: 400 });
    }

    const levelLabel =
      mode === "self-learner"
        ? targetDepth || "Basic to Master"
        : [gradeLevel || "General", targetDepth].filter(Boolean).join(" · ");

    const userPrompt = `Topic: ${topic}\nMode: ${mode}\nLevel / Target: ${levelLabel}`;
    const { data, model } = await generateStructuredJson<RawLearn>(SYSTEM_PROMPT, userPrompt, "gemini");

    if (!Array.isArray(data.steps) || !data.steps.length) {
      throw new Error("Could not generate steps for that topic.");
    }

    const topPhet = getPhetBySlug(data.recommendedPhetSlug)?.slug ?? matchPhetFromText(topic)?.slug ?? null;
    const used = new Set<string>();

    const steps: LearnStep[] = data.steps.slice(0, 8).map((r, i) => {
      const base = (r.id || `step-${i + 1}`).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "") || `step-${i + 1}`;
      const id = used.has(base) ? `${base}-${i + 1}` : base;
      used.add(id);
      const stage: LearnStage = r.stage && STAGES.includes(r.stage) ? r.stage : i < 2 ? "Basic" : i < 4 ? "Intermediate" : i < 6 ? "Advanced" : "Master";
      const label = r.label?.trim() || `Step ${i + 1}`;
      return {
        id,
        order: i + 1,
        label,
        stage,
        estimatedTime: r.estimatedTime?.trim() || "20 min",
        summary: r.summary?.trim() || `Core intuition for ${label}.`,
        howToApproach: r.howToApproach?.trim() || "Start with one concrete example before memorizing rules.",
        practiceTask: r.practiceTask?.trim() || `Explain ${label} in 3 lines from memory.`,
        prerequisites: Array.isArray(r.prerequisites) ? r.prerequisites : [],
        status: i === 0 ? "root" : "shaky",
        level: Math.min(2, Math.floor((i * 3) / Math.max(1, data.steps.length))),
        misconception: r.misconception?.trim() || "Memorizing terms without knowing how they connect.",
        miloBelief: r.miloBelief?.trim() || `I think ${label} is just a rule you memorize.`,
        transferProblem: r.transferProblem?.trim() || `Apply ${label} to a fresh everyday example.`,
        expectedPrinciple: r.expectedPrinciple?.trim() || r.summary?.trim() || `Explain why ${label} works.`,
        videoQuery: r.videoQuery?.trim() || `${topic} ${label} explained`,
        phetSlug: getPhetBySlug(r.phetSlug)?.slug ?? matchPhetFromText(`${topic} ${label}`)?.slug ?? topPhet,
        sandboxType: r.sandboxType && SANDBOXES.has(r.sandboxType) ? (r.sandboxType as LearnStep["sandboxType"]) : null,
      };
    });

    const idSet = new Set(steps.map((s) => s.id));
    const edges: LearnRoadmap["edges"] = [];
    steps.forEach((s, i) => {
      const prs = s.prerequisites.filter((p) => idSet.has(p) && p !== s.id);
      if (prs.length) prs.forEach((p) => edges.push({ id: `e-${p}-${s.id}`, source: p, target: s.id, relation: "feeds" }));
      else if (i > 0) edges.push({ id: `e-${steps[i - 1].id}-${s.id}`, source: steps[i - 1].id, target: s.id, relation: "feeds" });
    });

    const roadmap: LearnRoadmap = {
      id: makeId("learn", `${topic}-${mode}-${levelLabel}`),
      sessionId: makeId("sess-learn", `${topic}-${mode}-${levelLabel}`),
      topic,
      mode,
      levelLabel,
      overview: data.overview?.trim() || `A step-by-step path to master ${topic}.`,
      approachStrategy: data.approachStrategy?.trim() || "Learn one step, watch the refresher, then teach Milo.",
      recommendedPhetSlug: topPhet,
      steps,
      edges,
      completedStepIds: [],
      updatedAt: Date.now(),
    };

    return NextResponse.json({ roadmap, modelUsed: model });
  } catch (err) {
    return fail("learn", err, "Could not build that roadmap right now. Please try again.");
  }
}
