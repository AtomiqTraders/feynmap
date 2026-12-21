"use client";
import { useRef, useState } from "react";
import { Camera, CheckCircle2, Cpu, Loader2, Upload, X } from "lucide-react";

export interface ExtractedPhotoData {
  subject: string;
  problem: string;
  studentWork: string;
  visualNotes: string;
  modelUsed: string;
}

async function compressToJpeg(file: File): Promise<{ base64: string; preview: string; kb: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Unsupported image format—try JPG or PNG."));
      el.src = url;
    });
    const maxDim = 1280;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable.");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const preview = canvas.toDataURL("image/jpeg", 0.82);
    const base64 = preview.replace(/^data:image\/jpeg;base64,/, "");
    return { base64, preview, kb: Math.round((base64.length * 0.75) / 1024) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function PhotoExtractor({
  gradeLevel,
  onExtracted,
}: {
  gradeLevel?: string;
  onExtracted: (data: ExtractedPhotoData) => void;
}) {
  const camRef = useRef<HTMLInputElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "reading" | "done">("idle");
  const [meta, setMeta] = useState<{ engine: string; notes: string; kb: number } | null>(null);
  const [err, setErr] = useState("");

  const handleFile = async (file?: File | null) => {
    if (!file) return;
    setErr("");
    setStatus("reading");
    setMeta(null);
    try {
      const { base64, preview: dataUrl, kb } = await compressToJpeg(file);
      setPreview(dataUrl);

      const res = await fetch("/api/vision-extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64, mimeType: "image/jpeg", gradeLevel }),
      });
      const json = (await res.json()) as ExtractedPhotoData & { error?: string };
      if (!res.ok) throw new Error(json.error || "Could not read image.");

      setMeta({ engine: json.modelUsed, notes: json.visualNotes, kb });
      setStatus("done");
      onExtracted(json);
    } catch (e) {
      setStatus("idle");
      setErr(e instanceof Error ? e.message : "Could not process photo.");
    } finally {
      if (camRef.current) camRef.current.value = "";
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const clearPhoto = () => {
    setPreview(null);
    setStatus("idle");
    setMeta(null);
    setErr("");
  };

  return (
    <div className="rounded-2xl border-[3px] border-dashed border-[#2B3CF0]/55 bg-[var(--bg-surface)] p-4">
      <input ref={camRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => void handleFile(e.target.files?.[0])} />
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => void handleFile(e.target.files?.[0])} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#2B3CF0] dark:text-[#7A8BFF]">
            Photo-to-Map · Free Vision Cascade
          </p>
          <p className="mt-0.5 font-display text-sm font-extrabold">
            Snap handwritten work or upload a screenshot
          </p>
          <p className="text-xs text-[var(--ink-muted)]">
            Reads equations & diagrams into the form below so you can review before mapping.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={status === "reading"}
            onClick={() => camRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2B3CF0] px-3.5 py-2 font-display text-xs font-extrabold text-white transition hover:brightness-110 disabled:opacity-60"
          >
            {status === "reading" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
            {status === "reading" ? "Reading..." : "Take Photo"}
          </button>
          <button
            type="button"
            disabled={status === "reading"}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 font-display text-xs font-bold transition hover:border-[#2B3CF0] disabled:opacity-60"
          >
            <Upload className="h-3.5 w-3.5" /> Upload
          </button>
        </div>
      </div>

      {preview && (
        <div className="mt-3 flex items-start gap-3 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Uploaded work preview" className="h-16 w-16 shrink-0 rounded-lg border border-[var(--border-subtle)] object-cover" />
          <div className="min-w-0 flex-1 space-y-1">
            {status === "reading" ? (
              <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#2B3CF0]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Extracting text & diagrams...
              </p>
            ) : meta ? (
              <>
                <p className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-bold text-[var(--node-fixed)]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Extracted ({meta.kb} KB) · Review below
                </p>
                <p className="flex items-center gap-1 truncate font-mono text-[10px] text-[var(--ink-muted)]">
                  <Cpu className="h-3 w-3 shrink-0" /> {meta.engine}
                </p>
                {meta.notes && (
                  <p className="text-xs text-[var(--ink-muted)]">
                    <strong className="text-[var(--ink-primary)]">Diagram note:</strong> {meta.notes}
                  </p>
                )}
              </>
            ) : null}
          </div>
          <button type="button" onClick={clearPhoto} aria-label="Remove photo" className="rounded-lg p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {err && <p className="mt-2.5 text-xs font-semibold text-[var(--node-root)]">{err}</p>}
    </div>
  );
}
