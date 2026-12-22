import { NextResponse } from "next/server";

/** Longest text each field may carry into a prompt. */
export const LIMITS = {
  short: 160, // subject, grade, stack, depth
  topic: 300, // topic, project
  text: 4000, // problem, student work, explanation
  node: 600, // one concept field sent back by the browser
  turns: 10, // teach-back turns kept as context
} as const;

const WINDOW_MS = 60_000;
const MAX_KEYS = 5000;
const hits = new Map<string, { count: number; resetAt: number }>();

/** Text from an untrusted body: always a string, trimmed and capped. */
export function clip(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function clientIp(req: Request): string {
  // Vercel sets x-real-ip itself, so a caller cannot forge it there.
  return req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}

/**
 * Refuses calls from other websites and slows down floods.
 * The counter lives in one server instance's memory, so it is a brake, not a
 * hard cap: set spend limits at the AI providers and a Vercel Firewall rule too.
 */
export function guard(req: Request, bucket: string, perMinute: number): NextResponse | null {
  const site = req.headers.get("sec-fetch-site");
  if (site === "cross-site") {
    return NextResponse.json({ error: "Not allowed from another site." }, { status: 403 });
  }

  const now = Date.now();
  const key = `${bucket}:${clientIp(req)}`;
  const slot = hits.get(key);
  if (!slot || slot.resetAt <= now) {
    if (hits.size >= MAX_KEYS) {
      for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
      if (hits.size >= MAX_KEYS) hits.clear();
    }
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return null;
  }
  slot.count += 1;
  if (slot.count <= perMinute) return null;
  return NextResponse.json(
    { error: "That was a lot of requests. Give it a minute and try again." },
    { status: 429, headers: { "Retry-After": String(Math.ceil((slot.resetAt - now) / 1000)) } }
  );
}

/** Keeps provider names, keys and raw errors in the server log only. */
export function fail(where: string, err: unknown, message: string, status = 502): NextResponse {
  console.error(`[${where}]`, err instanceof Error ? err.message : err);
  return NextResponse.json({ error: message }, { status });
}
