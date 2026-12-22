import { NextResponse } from "next/server";
import { generateStructuredJson } from "@/lib/aiRouter";
import { clip, fail, guard, LIMITS } from "@/lib/apiGuard";
import { BuildBlueprint, BuildLevel, BuildMilestone, BuildStage } from "@/lib/build";

const STAGES: BuildStage[] = ["Setup", "Core", "Polish", "Ship"];

interface RawBuild {
  overview?: string;
  architecture?: string;
  stack?: string[];
  milestones?: Array<Partial<BuildMilestone>>;
}

const SYSTEM_PROMPT = `You are FeynMap's Constructionist Project Mentor.
Given ANY real-world project idea, skill level, and optional stack/materials, create a guided 4-to-6 milestone Build Blueprint that teaches the learner WHY each piece works (never blind copy-paste).

Return STRICT JSON:
{
  "overview": "2 crisp sentences on what the finished project does",
  "architecture": "1-2 sentences explaining how the core components connect",
  "stack": ["3 to 6 short tools, libraries, or materials needed"],
  "milestones": [
    {
      "id": "kebab-case-id",
      "label": "Short Milestone Title (2-5 words)",
      "stage": "Setup" | "Core" | "Polish" | "Ship",
      "estimatedTime": "e.g., 30 min",
      "summary": "1 sentence on what you ship in this milestone",
      "conceptsNeeded": "Key mental models required here",
      "howToBuild": "2 concrete sentences explaining how to build this step",
      "starterSnippet": "3-6 compact lines of starter code, CLI command, or wiring steps",
      "pitfall": "Top beginner bug to watch out for",
      "miloBelief": "1 first-person sentence showing Milo's naive copy-paste misconception",
      "transferProblem": "Short 'what breaks if...' scenario to test real understanding",
      "expectedPrinciple": "Core engineering reason required to pass Milo's check",
      "videoQuery": "4-7 word focused YouTube tutorial search query"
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
    const b = (await req.json()) as { project?: string; level?: BuildLevel; stackInput?: string };
    const project = clip(b.project, LIMITS.topic);
    const level: BuildLevel = b.level === "Intermediate" || b.level === "Builder" ? b.level : "Beginner";
    const stackInput = clip(b.stackInput, LIMITS.short);
    if (!project) return NextResponse.json({ error: "Describe what you want to build first." }, { status: 400 });

    const prompt = `Project: ${project}\nSkill Level: ${level}\nPreferred Stack/Materials: ${stackInput || "Recommend simplest practical stack"}`;
    const { data, model } = await generateStructuredJson<RawBuild>(SYSTEM_PROMPT, prompt, "gemini");
    if (!Array.isArray(data.milestones) || !data.milestones.length) throw new Error("Could not generate build milestones.");

    const used = new Set<string>();
    const milestones: BuildMilestone[] = data.milestones.slice(0, 6).map((r, i) => {
      const base = (r.id || `m-${i + 1}`).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "") || `m-${i + 1}`;
      const id = used.has(base) ? `${base}-${i + 1}` : base;
      used.add(id);
      const label = r.label?.trim() || `Milestone ${i + 1}`;
      const stage: BuildStage = r.stage && STAGES.includes(r.stage) ? r.stage : STAGES[Math.min(3, Math.floor((i * 4) / Math.max(1, data.milestones!.length)))];
      return {
        id, order: i + 1, label, stage,
        estimatedTime: r.estimatedTime?.trim() || "30 min",
        summary: r.summary?.trim() || `Build ${label}.`,
        conceptsNeeded: r.conceptsNeeded?.trim() || "Core project fundamentals.",
        howToBuild: r.howToBuild?.trim() || "Start with the smallest working vertical slice and test it.",
        starterSnippet: r.starterSnippet?.trim() || "# Start with a minimal working prototype",
        pitfall: r.pitfall?.trim() || "Copy-pasting without testing each piece independently.",
        status: i === 0 ? "root" : "shaky",
        level: Math.min(2, Math.floor((i * 3) / Math.max(1, data.milestones!.length))),
        misconception: r.pitfall?.trim() || "Treating the build like a black box.",
        miloBelief: r.miloBelief?.trim() || `I just pasted code for ${label} and assumed it handles edge cases automatically.`,
        transferProblem: r.transferProblem?.trim() || `What would break in ${label} if an input or dependency fails?`,
        expectedPrinciple: r.expectedPrinciple?.trim() || r.conceptsNeeded?.trim() || `Explain why ${label} works.`,
        videoQuery: r.videoQuery?.trim() || `${project} ${label} tutorial`,
        phetSlug: null, sandboxType: null,
      };
    });

    const blueprint: BuildBlueprint = {
      id: makeId("build", `${project}-${level}`),
      sessionId: makeId("sess-build", `${project}-${level}`),
      project, level, stackInput,
      overview: data.overview?.trim() || `A hands-on blueprint to build ${project}.`,
      architecture: data.architecture?.trim() || "Build one working slice at a time and test each milestone with Milo.",
      stack: Array.isArray(data.stack) && data.stack.length ? data.stack.slice(0, 6) : [stackInput || "Core Tools"],
      milestones, completedIds: [], updatedAt: Date.now(),
    };
    return NextResponse.json({ blueprint, modelUsed: model });
  } catch (err) {
    return fail("build", err, "Could not generate that blueprint right now. Please try again.");
  }
}
