"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, PlayCircle } from "lucide-react";
import { DEMO_NODE_VIDEOS, VideoResource } from "@/lib/demoVideos";
import { PrereqNode } from "@/lib/types";

export function VideoResources({
  node,
  subject,
  collapsible = false,
}: {
  node: PrereqNode;
  subject: string;
  collapsible?: boolean;
}) {
  const curated = DEMO_NODE_VIDEOS[node.id] ?? null;
  const query =
    (node as PrereqNode & { videoQuery?: string }).videoQuery ||
    `${subject} ${node.label} explained clearly`;
  const fallbackSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    query
  )}`;

  const [open, setOpen] = useState(!collapsible);
  const [videos, setVideos] = useState<VideoResource[]>(curated ?? []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (curated && curated.length > 0) {
      setVideos(curated);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetch(`/api/videos?q=${encodeURIComponent(query)}`)
      .then((r) => r.json())
      .then((data: { videos?: VideoResource[] }) => {
        if (!cancelled) {
          setVideos(Array.isArray(data.videos) ? data.videos : []);
        }
      })
      .catch(() => {
        if (!cancelled) setVideos([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [node.id, query, curated]);

  const content = (
    <div className="space-y-2.5">
      {loading ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-[11px] text-[var(--ink-muted)]">
          Finding clear video explanations...
        </div>
      ) : videos.length > 0 ? (
        videos.map((v) => (
          <a
            key={v.url}
            href={v.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 transition hover:border-[var(--ink-muted)]"
          >
            <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-[var(--bg-subtle)]">
              <img
                src={v.thumbnail}
                alt={v.title}
                className="h-full w-full object-cover transition group-hover:scale-105"
                loading="lazy"
              />
              <span className="absolute right-1 bottom-1 rounded bg-black/80 px-1 py-0.5 font-mono text-[9px] text-white">
                {v.duration}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-xs font-semibold leading-snug text-[var(--ink-primary)]">
                {v.title}
              </p>
              <p className="mt-0.5 truncate font-mono text-[10px] text-[var(--ink-muted)]">
                {v.channel}
                {v.note ? ` · ${v.note}` : ""}
              </p>
            </div>

            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)] transition group-hover:text-[var(--cta-pop)]" />
          </a>
        ))
      ) : (
        <a
          href={fallbackSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs font-medium transition hover:border-[var(--ink-muted)]"
        >
          <span className="flex items-center gap-2">
            <PlayCircle className="h-4 w-4 text-[var(--cta-pop)]" />
            Watch tutorials on YouTube for &ldquo;{node.label}&rdquo;
          </span>
          <ExternalLink className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
        </a>
      )}

      {videos.length > 0 && (
        <a
          href={fallbackSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
        >
          More lessons on YouTube
          <ExternalLink className="h-2.5 w-2.5" />
        </a>
      )}
    </div>
  );

  if (collapsible) {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-medium text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
        >
          <span className="flex items-center gap-2">
            <PlayCircle className="h-4 w-4 text-[var(--ink-muted)]" />
            Need a quick video refresher before teaching Milo?
          </span>
          {open ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
        {open && <div className="px-3.5 pb-3.5">{content}</div>}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[var(--ink-muted)]">
        <PlayCircle className="h-3.5 w-3.5" />
        Quick Video Refresher
      </p>
      {content}
    </div>
  );
}
