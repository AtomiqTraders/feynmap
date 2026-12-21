import { NextResponse } from "next/server";
import type { VideoResource } from "@/lib/demoVideos";

function extractVideoRenderers(html: string): VideoResource[] {
  const results: VideoResource[] = [];
  const seen = new Set<string>();

  const marker = "var ytInitialData = ";
  const start = html.indexOf(marker);
  if (start === -1) return results;

  const rest = html.slice(start + marker.length);
  const end = rest.indexOf(";</script>");
  if (end === -1) return results;

  try {
    const data = JSON.parse(rest.slice(0, end)) as unknown;
    const walk = (node: unknown) => {
      if (!node || typeof node !== "object" || results.length >= 2) return;
      if (Array.isArray(node)) {
        for (const item of node) walk(item);
        return;
      }
      const obj = node as Record<string, unknown>;
      if (obj.videoRenderer && typeof obj.videoRenderer === "object") {
        const vr = obj.videoRenderer as Record<string, unknown>;
        const videoId = typeof vr.videoId === "string" ? vr.videoId : "";
        if (/^[a-zA-Z0-9_-]{11}$/.test(videoId) && !seen.has(videoId)) {
          const titleObj = vr.title as { runs?: { text?: string }[] } | undefined;
          const ownerObj = vr.ownerText as { runs?: { text?: string }[] } | undefined;
          const lengthObj = vr.lengthText as { simpleText?: string } | undefined;
          const title = titleObj?.runs?.[0]?.text?.trim() || "";
          const channel = ownerObj?.runs?.[0]?.text?.trim() || "YouTube";
          const duration = lengthObj?.simpleText?.trim() || "Video";

          if (title) {
            seen.add(videoId);
            results.push({
              title,
              channel,
              url: `https://www.youtube.com/watch?v=${videoId}`,
              duration,
              thumbnail: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
            });
          }
        }
      }
      for (const val of Object.values(obj)) walk(val);
    };
    walk(data);
  } catch {
    return [];
  }

  return results;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  if (!q) {
    return NextResponse.json({ videos: [], searchUrl: "https://www.youtube.com" });
  }

  const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);

    const res = await fetch(`${searchUrl}&hl=en`, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
        Cookie: "CONSENT=YES+cb.20210328-17-p0.en+FX+667",
      },
      next: { revalidate: 3600 },
    });
    clearTimeout(timer);

    if (!res.ok) {
      return NextResponse.json({ videos: [], searchUrl });
    }

    const html = await res.text();
    const videos = extractVideoRenderers(html);
    return NextResponse.json(
      { videos, searchUrl },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } }
    );
  } catch {
    return NextResponse.json({ videos: [], searchUrl });
  }
}
