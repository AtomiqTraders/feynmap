import { getPhetBySlug } from "./phetCatalog";
import { DiagnosisResult, NodeStatus, PrereqEdge, PrereqNode, SandboxType } from "./types";

const STATUSES: NodeStatus[] = ["root", "shaky", "fixed", "mastered"];
const SANDBOXES = ["chain-rule", "projectile", "recursion", "bayes"];
const CATEGORIES: DiagnosisResult["misconceptionCategory"][] = [
  "Overgeneralization", "Missing Prerequisite", "Procedural Slip", "Causal Confusion", "Boundary Blindspot",
];

const str = (v: unknown, fallback = ""): string =>
  typeof v === "string" ? v.trim() || fallback : typeof v === "number" ? String(v) : fallback;

/**
 * Turns whatever a model (or old localStorage) holds into a map the UI can
 * always draw: string fields, unique ids, one root, edges that point at real nodes.
 * Returns null when there is no usable node at all.
 */
export function normalizeDiagnosis(raw: unknown): DiagnosisResult | null {
  if (!raw || typeof raw !== "object") return null;
  const d = raw as Record<string, unknown>;
  const rawNodes = (Array.isArray(d.nodes) ? d.nodes : []).filter(
    (n): n is Record<string, unknown> => Boolean(n) && typeof n === "object"
  );
  if (!rawNodes.length) return null;

  const used = new Set<string>();
  const nodes: PrereqNode[] = rawNodes.map((n, i) => {
    const base = str(n.id, `node-${i + 1}`);
    const id = used.has(base) ? `${base}-${i + 1}` : base;
    used.add(id);
    const label = str(n.label, `Step ${i + 1}`);
    const summary = str(n.summary, label);
    const level = Number(n.level);
    return {
      ...(n as unknown as PrereqNode),
      id,
      label,
      summary,
      status: STATUSES.includes(n.status as NodeStatus) ? (n.status as NodeStatus) : "shaky",
      level: Number.isFinite(level) ? Math.max(0, Math.min(9, Math.round(level))) : 0,
      misconception: str(n.misconception) || null,
      miloBelief: str(n.miloBelief, `I think ${label} is just a rule you memorize.`),
      transferProblem: str(n.transferProblem, `Apply ${label} to a fresh example.`),
      expectedPrinciple: str(n.expectedPrinciple, summary),
      videoQuery: str(n.videoQuery) || undefined,
      phetSlug: getPhetBySlug(str(n.phetSlug))?.slug ?? null,
      sandboxType: SANDBOXES.includes(str(n.sandboxType)) ? (n.sandboxType as SandboxType) : null,
    };
  });

  const wanted = str(d.rootCauseNodeId);
  const root =
    nodes.find((n) => n.id === wanted) ??
    nodes.find((n) => n.status === "root") ??
    nodes.find((n) => n.status === "shaky") ??
    nodes[0];
  for (const n of nodes) {
    if (n.id === root.id) {
      if (n.status !== "fixed") n.status = "root";
    } else if (n.status === "root") n.status = "shaky";
  }

  const ids = new Set(nodes.map((n) => n.id));
  const seen = new Set<string>();
  const edges: PrereqEdge[] = (Array.isArray(d.edges) ? d.edges : [])
    .filter((e): e is Record<string, unknown> => Boolean(e) && typeof e === "object")
    .map((e) => ({ source: str(e.source), target: str(e.target), relation: str(e.relation, "feeds") }))
    .filter((e) => {
      const id = `${e.source}>${e.target}`;
      if (!ids.has(e.source) || !ids.has(e.target) || e.source === e.target || seen.has(id)) return false;
      seen.add(id);
      return true;
    })
    .map((e, i) => ({ id: `e${i + 1}`, ...e }));

  const target = str(d.targetConcept, root.label);
  return {
    ...(d as unknown as DiagnosisResult),
    subject: str(d.subject, "General"),
    targetConcept: target,
    misconceptionTitle: str(d.misconceptionTitle, target),
    misconceptionCategory: CATEGORIES.find((c) => c === d.misconceptionCategory) ?? "Missing Prerequisite",
    rootCauseNodeId: root.id,
    diagnosisSummary: str(d.diagnosisSummary),
    cognitiveLoadNote: str(d.cognitiveLoadNote, "Focus on one idea at a time."),
    recommendedPhetSlug: getPhetBySlug(str(d.recommendedPhetSlug))?.slug ?? null,
    nodes,
    edges,
  };
}
