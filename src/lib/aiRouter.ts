import { GoogleGenAI } from "@google/genai";

export const GEMINI_CASCADE = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-4-hydrogen",
] as const;

export const GROQ_CASCADE = [
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
] as const;

type Provider = "gemini" | "groq";

function extractJson<T>(raw: string): T {
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  const slice = start >= 0 && end > start ? cleaned.slice(start, end + 1) : cleaned;
  return JSON.parse(slice) as T;
}

async function runGemini<T>(
  systemInstruction: string,
  userPrompt: string
): Promise<{ data: T; model: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error("GEMINI_API_KEY missing");

  const ai = new GoogleGenAI({ apiKey });
  let lastErr = "Gemini cascade failed";

  for (const model of GEMINI_CASCADE) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: userPrompt,
        config: {
          systemInstruction,
          temperature: 0.25,
          responseMimeType: "application/json",
        },
      });
      const raw = response.text?.trim() ?? "";
      if (!raw) throw new Error("Empty Gemini response");
      return { data: extractJson<T>(raw), model: `gemini:${model}` };
    } catch (err) {
      lastErr = `gemini:${model} -> ${err instanceof Error ? err.message : String(err)}`;
    }
  }
  throw new Error(lastErr);
}

async function runGroq<T>(
  systemInstruction: string,
  userPrompt: string
): Promise<{ data: T; model: string }> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) throw new Error("GROQ_API_KEY missing");

  let lastErr = "Groq cascade failed";

  for (const model of GROQ_CASCADE) {
    try {
      const res = await fetch("[https://api.groq.com/openai/v1/chat/completions](https://api.groq.com/openai/v1/chat/completions)", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.25,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemInstruction },
            { role: "user", content: userPrompt },
          ],
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`HTTP ${res.status}: ${text.slice(0, 140)}`);
      }

      const payload = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const raw = payload.choices?.[0]?.message?.content?.trim() ?? "";
      if (!raw) throw new Error("Empty Groq response");
      return { data: extractJson<T>(raw), model: `groq:${model}` };
    } catch (err) {
      lastErr = `groq:${model} -> ${err instanceof Error ? err.message : String(err)}`;
    }
  }
  throw new Error(lastErr);
}

export async function generateStructuredJson<T>(
  systemInstruction: string,
  userPrompt: string,
  preferred: Provider = "gemini"
): Promise<{ data: T; model: string }> {
  const order: Provider[] =
    preferred === "groq" ? ["groq", "gemini"] : ["gemini", "groq"];
  const errors: string[] = [];

  for (const provider of order) {
    try {
      if (provider === "groq") {
        return await runGroq<T>(systemInstruction, userPrompt);
      }
      return await runGemini<T>(systemInstruction, userPrompt);
    } catch (err) {
      errors.push(err instanceof Error ? err.message : String(err));
    }
  }

  throw new Error(`All AI providers failed (${errors.join(" | ")})`);
}
