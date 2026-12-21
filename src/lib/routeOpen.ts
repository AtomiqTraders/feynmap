"use client";
import { useSyncExternalStore } from "react";

export interface RouteOpenState {
  label: string;
  accent: string;
  startedAt: number;
}

let current: RouteOpenState | null = null;
let safetyTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

export function inferRouteMeta(pathname: string): { label: string; accent: string } {
  if (pathname.startsWith("/build/blueprint")) return { label: "Opening blueprint", accent: "#14B8A6" };
  if (pathname.startsWith("/build")) return { label: "Opening Build Studio", accent: "#14B8A6" };
  if (pathname.startsWith("/learn/roadmap")) return { label: "Opening roadmap", accent: "#14B8A6" };
  if (pathname.startsWith("/learn")) return { label: "Opening Learn Anything", accent: "#14B8A6" };
  if (pathname.startsWith("/map")) return { label: "Opening prerequisite map", accent: "#2ECC71" };
  if (pathname.startsWith("/teach")) return { label: "Opening Milo", accent: "#B98EFF" };
  if (pathname.startsWith("/check")) return { label: "Opening Check", accent: "#2B3CF0" };
  if (pathname.startsWith("/labs")) return { label: "Opening STEM Labs", accent: "#FF7A1A" };
  if (pathname.startsWith("/space")) return { label: "Opening My Space", accent: "#B98EFF" };
  if (pathname.startsWith("/builder")) return { label: "Opening Builder profile", accent: "#FFC119" };
  if (pathname.startsWith("/eval")) return { label: "Opening Eval Lab", accent: "#FF7A1A" };
  return { label: "Opening workspace", accent: "#FF7A1A" };
}

export function beginRouteOpen(label?: string, accent = "#14B8A6") {
  if (safetyTimer) clearTimeout(safetyTimer);
  current = {
    label: (label || "Opening workspace").trim(),
    accent,
    startedAt: Date.now(),
  };
  notify();
  safetyTimer = setTimeout(() => {
    current = null;
    safetyTimer = null;
    notify();
  }, 7000);
}

export function clearRouteOpen() {
  if (safetyTimer) {
    clearTimeout(safetyTimer);
    safetyTimer = null;
  }
  if (!current) return;
  current = null;
  notify();
}

export function useRouteOpen(): RouteOpenState | null {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
    () => null
  );
}
