"use client";
import React from "react";

const PALETTE: Record<string, { deep: string; front: string; crest: string }> = {
  "/check": { deep: "#1A27B8", front: "rgba(125, 165, 255, 0.52)", crest: "rgba(255, 255, 255, 0.72)" },
  "/learn": { deep: "#0B877A", front: "rgba(153, 246, 228, 0.58)", crest: "rgba(255, 255, 255, 0.78)" },
  "/teach": { deep: "#824CEB", front: "rgba(233, 213, 255, 0.58)", crest: "rgba(255, 255, 255, 0.8)" },
  "/map": { deep: "#1B9E52", front: "rgba(167, 243, 208, 0.56)", crest: "rgba(255, 255, 255, 0.78)" },
  "/labs": { deep: "#CC5500", front: "rgba(254, 215, 170, 0.56)", crest: "rgba(255, 255, 255, 0.78)" },
};

export function DockFluidOverlay({ href }: { href: string }) {
  const c = PALETTE[href] ?? PALETTE["/learn"];
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
      {/* Back liquid wave */}
      <svg
        viewBox="0 0 240 64"
        preserveAspectRatio="none"
        className="animate-feynmap-fluid-back absolute -bottom-1 left-0 h-[86%] w-[165%]"
      >
        <path
          d="M0 24 Q30 8 60 24 T120 24 T180 24 T240 24 L240 64 L0 64 Z"
          fill={c.deep}
          opacity="0.58"
        />
      </svg>

      {/* Counter-moving front liquid wave */}
      <svg
        viewBox="0 0 240 64"
        preserveAspectRatio="none"
        className="animate-feynmap-fluid-front absolute -bottom-1 left-0 h-[78%] w-[165%]"
      >
        <path
          d="M0 22 Q30 38 60 22 T120 22 T180 22 T240 22 L240 64 L0 64 Z"
          fill={c.front}
        />
      </svg>

      {/* Left-wall splash crest + droplets */}
      <span
        className="animate-feynmap-splash-l absolute bottom-0 left-0 h-[88%] w-3.5 rounded-tr-full"
        style={{ background: `linear-gradient(to top, ${c.front}, ${c.crest})` }}
      />
      <span
        className="animate-feynmap-drop-l absolute top-2 left-2 h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: c.crest, "--dx": "5px", "--dx2": "9px" } as React.CSSProperties}
      />

      {/* Right-wall splash crest + droplets (half-cycle offset) */}
      <span
        className="animate-feynmap-splash-r absolute right-0 bottom-0 h-[88%] w-3.5 rounded-tl-full"
        style={{ background: `linear-gradient(to top, ${c.front}, ${c.crest})` }}
      />
      <span
        className="animate-feynmap-drop-r absolute top-2 right-2 h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: c.crest, "--dx": "-5px", "--dx2": "-9px" } as React.CSSProperties}
      />
    </span>
  );
}
