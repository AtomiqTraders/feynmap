import { GoogleGenAI } from "@google/genai";

export const GEMINI_CASCADE = [
  "gemini-3.5-flash-lite",
  "gemini-helium",
  "gemini-3.8-flash",
] as const;

export const GROQ_CASCADE = [
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
] as const;

export type Provider = "gemini" | "groq" | "nvidia" | "openrouter";
export interface VisionImage { base64: string; mimeType: string; }

function extractJson<T>(raw: string): T {
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const s = cleaned.indexOf("{");
  const e = cleaned.lastIndexOf("}");
  return JSON.parse(s >= 0 && e > s ? cleaned.slice(s, e + 1) : cleaned) as T;
}

async function runGemini<T>(
  systemInstruction: string,
  userPrompt: string,
  deadline: number,
  image?: VisionImage
): Promise<{ data: T; model: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error("GEMINI_API_KEY missing");
  const ai = new GoogleGenAI({ apiKey });
  let lastErr = "Gemini failed";

  for (const model of GEMINI_CASCADE) {
    if (Date.now() > deadline) throw new Error(`${lastErr} (out of time)`);
    try {
      const contents = image
        ? [{ inlineData: { mimeType: image.mimeType, data: image.base64 } }, userPrompt]
        : userPrompt;
      const res = await ai.models.generateContent({
        model,
        contents,
        config: { systemInstruction, temperature: 0.25, responseMimeType: "application/json", abortSignal: AbortSignal.timeout(15000) },
      });
      const raw = res.text?.trim() ?? "";
      if (!raw) throw new Error("Empty response");
      return { data: extractJson<T>(raw), model: `gemini:${model}` };
    } catch (err) {
      lastErr = `gemini:${model} -> ${err instanceof Error ? err.message : String(err)}`;
    }
  }
  throw new Error(lastErr);
}

const OAI_CFG: Record<Exclude<Provider, "gemini">, {
  url: string; env: string; text: readonly string[]; vision: readonly string[];
}> = {
  groq: {
    url: "https://api.groq.com/openai/v1/chat/completions",
    env: "GROQ_API_KEY",
    text: GROQ_CASCADE,
    vision: ["qwen/qwen3.8-27b"],
  },
  nvidia: {
    url: "https://integrate.api.nvidia.com/v1/chat/completions",
    env: "NVIDIA_API_KEY",
    text: ["nvidia/nemotron-3.5-lightning-30b-a3b"],
    vision: ["nvidia/nemotron-3.5-super-vl-120b-a12b"],
  },
  openrouter: {
    url: "https://openrouter.ai/api/v1/chat/completions",
    env: "OPENROUTER_API_KEY",
    text: ["openrouter/free"],
    vision: ["openrouter/free"],
  },
};

async function runOpenAICompat<T>(
  provider: Exclude<Provider, "gemini">,
  systemInstruction: string,
  userPrompt: string,
  deadline: number,
  image?: VisionImage
): Promise<{ data: T; model: string }> {
  const cfg = OAI_CFG[provider];
  const apiKey = process.env[cfg.env]?.trim();
  if (!apiKey) throw new Error(`${cfg.env} missing`);
  const models = image ? cfg.vision : cfg.text;
  let lastErr = `${provider} failed`;

  for (const model of models) {
    if (Date.now() > deadline) throw new Error(`${lastErr} (out of time)`);
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 15000);
    try {
      const userContent = image
        ? [
            { type: "text", text: userPrompt },
            { type: "image_url", image_url: { url: `data:${image.mimeType};base64,${image.base64}` } },
          ]
        : userPrompt;
      const body: Record<string, unknown> = {
        model,
        temperature: 0.25,
        messages: [
          { role: "system", content: systemInstruction },
          { role: "user", content: userContent },
        ],
      };
      if (provider !== "openrouter") body.response_format = { type: "json_object" };
      if (provider === "nvidia") body.chat_template_kwargs = { enable_thinking: false };
      if (provider === "groq" && image) body.reasoning_effort = "none";

      const res = await fetch(cfg.url, {
        method: "POST",
        signal: ac.signal,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          ...(provider === "openrouter" ? { "X-Title": "FeynMap" } : {}),
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 120)}`);
      const json = (await res.json()) as { choices?: { message?: { content?: string } }[]; model?: string };
      const raw = json.choices?.[0]?.message?.content?.trim() ?? "";
      if (!raw) throw new Error("Empty response");
      return { data: extractJson<T>(raw), model: `${provider}:${json.model || model}` };
    } catch (err) {
      lastErr = `${provider}:${model} -> ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(lastErr);
}

async function runCascade<T>(
  order: Provider[],
  systemInstruction: string,
  userPrompt: string,
  image?: VisionImage
): Promise<{ data: T; model: string }> {
  const errors: string[] = [];
  // No new attempt starts after this, so an answer or a clean error arrives inside maxDuration.
  const deadline = Date.now() + 42_000;
  for (const p of order) {
    try {
      return p === "gemini"
        ? await runGemini<T>(systemInstruction, userPrompt, deadline, image)
        : await runOpenAICompat<T>(p, systemInstruction, userPrompt, deadline, image);
    } catch (err) {
      errors.push(err instanceof Error ? err.message : String(err));
    }
  }
  throw new Error(`All AI providers failed (${errors.join(" | ")})`);
}

export async function generateStructuredJson<T>(
  systemInstruction: string,
  userPrompt: string,
  preferred: Provider = "gemini"
): Promise<{ data: T; model: string }> {
  const order: Provider[] =
    preferred === "groq"
      ? ["groq", "nvidia", "gemini", "openrouter"]
      : ["gemini", "groq", "nvidia", "openrouter"];
  return runCascade<T>(order, systemInstruction, userPrompt);
}

export async function generateVisionJson<T>(
  systemInstruction: string,
  userPrompt: string,
  image: VisionImage
): Promise<{ data: T; model: string }> {
  return runCascade<T>(["groq", "nvidia", "openrouter", "gemini"], systemInstruction, userPrompt, image);
}
