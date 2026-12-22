"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { DEMO_FILM } from "@/lib/builder";

export function DemoFilm() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [started, setStarted] = useState(false);

  const playFrom = (seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    setStarted(true);
    video.currentTime = seconds;
    // The browser can refuse to play; its own controls are on screen by then.
    video.play().catch(() => {});
  };

  return (
    <section aria-label="Demo film" className="flex flex-col">
      <div className="pl-3">
        <span className="inline-block rounded-t-xl bg-[#FFC119] px-3 py-1 font-display text-[11px] font-extrabold text-[#181A2A]">
          Demo Film
        </span>
      </div>
      <div className="rounded-2xl border-[3px] border-[#FFC119] bg-[var(--bg-surface)] p-3 sm:p-4">
        <div className="relative aspect-video overflow-hidden rounded-xl border-2 border-[var(--border-subtle)] bg-[#FAF6F0]">
          <video
            ref={videoRef}
            src={DEMO_FILM.src}
            poster={DEMO_FILM.poster}
            preload="none"
            playsInline
            controls={started}
            onPlay={() => setStarted(true)}
            aria-label={`${DEMO_FILM.title}. Music and on-screen text, no speech.`}
            className="h-full w-full object-cover"
          />
          {!started && (
            <button
              type="button"
              onClick={() => playFrom(0)}
              aria-label={`Play ${DEMO_FILM.title}`}
              className="group absolute inset-0 flex items-center justify-center"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-[#181A2A] bg-[#FF7A1A] text-[#181A2A] shadow-lg transition group-hover:scale-105 group-active:scale-95 sm:h-16 sm:w-16">
                <Play className="ml-0.5 h-6 w-6 fill-current" />
              </span>
              <span className="absolute right-2.5 bottom-2.5 rounded-full bg-[#181A2A] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#F5F4F0]">
                {DEMO_FILM.length}
              </span>
            </button>
          )}
        </div>

        <h2 className="mt-3 font-display text-base font-extrabold">{DEMO_FILM.title}</h2>
        <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">{DEMO_FILM.note}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {DEMO_FILM.chapters.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={() => playFrom(c.at)}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 font-mono text-[11px] font-semibold transition hover:border-[var(--ink-primary)]"
            >
              <span className={`h-2 w-2 rounded-full ${c.dot}`} />
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
