"use client";

import { useEffect, useState } from "react";
import { BookMarked, Download, RotateCcw, Trash2, X } from "lucide-react";
import {
  activateJournalSession,
  deleteJournalEntry,
  loadJournal,
  resetDemoState,
  StudySession,
} from "@/lib/session";

export function JournalDrawer({
  open,
  onClose,
  activeSessionId,
  onSelectSession,
}: {
  open: boolean;
  onClose: () => void;
  activeSessionId?: string;
  onSelectSession?: (session: StudySession) => void;
}) {
  const [entries, setEntries] = useState<StudySession[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (open) {
      setEntries(loadJournal());
      setConfirmReset(false);
    }
  }, [open]);

  if (!open) return null;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(entries, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "feynmap-study-journal.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetDemo = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    const fresh = resetDemoState();
    setEntries([]);
    setConfirmReset(false);
    onSelectSession?.(fresh);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]">
      <div className="flex h-full w-full max-w-md flex-col border-l-[3.5px] border-[#2ECC71] bg-[var(--bg-canvas)] p-5 text-[var(--ink-primary)] shadow-2xl">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <div className="flex items-center gap-2">
            <BookMarked className="h-4 w-4 text-[#2ECC71]" />
            <h2 className="font-display text-lg font-extrabold">Study Journal</h2>
          </div>
          <div className="flex items-center gap-1.5">
            {entries.length > 0 && (
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1 rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-[11px] font-bold hover:border-[var(--ink-primary)]"
              >
                <Download className="h-3 w-3" />
                JSON
              </button>
            )}
            <button
              type="button"
              onClick={handleResetDemo}
              className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 font-mono text-[11px] font-bold transition ${
                confirmReset
                  ? "border-[var(--node-root)] bg-[var(--node-root-soft)] text-[var(--node-root)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--ink-primary)]"
              }`}
            >
              <RotateCcw className="h-3 w-3" />
              {confirmReset ? "Confirm?" : "Reset"}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close journal"
              className="rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 hover:border-[var(--ink-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
          {entries.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center text-xs text-[var(--ink-muted)]">
              No saved maps yet. Open a starter or run a check on{" "}
              <strong className="text-[var(--ink-primary)]">Check</strong> to
              start your journal.
            </div>
          ) : (
            entries.map((entry) => {
              const isCurrent = entry.id === activeSessionId;
              const total = entry.diagnosis.nodes.length;
              const fixed = entry.repairedIds.length;
              return (
                <div
                  key={entry.id}
                  className={`rounded-2xl border-[3px] bg-[var(--bg-surface)] p-4 transition ${
                    isCurrent
                      ? "border-[#2ECC71]"
                      : "border-[var(--border-subtle)]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">
                        {entry.diagnosis.subject} · {fixed}/{total} repaired
                      </span>
                      <p className="mt-0.5 font-display text-sm font-extrabold leading-snug">
                        {entry.diagnosis.misconceptionTitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEntries(deleteJournalEntry(entry.id))}
                      aria-label="Delete saved map"
                      className="rounded-lg p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--node-root)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="mt-1.5 line-clamp-2 text-xs text-[var(--ink-muted)]">
                    {entry.problem}
                  </p>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                      {new Date(entry.updatedAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const activated = activateJournalSession(entry.id);
                        if (activated) {
                          onSelectSession?.(activated);
                          onClose();
                        }
                      }}
                      className="rounded-full bg-[#FF7A1A] px-3.5 py-1 font-display text-xs font-extrabold text-[#181A2A] hover:brightness-105"
                    >
                      {isCurrent ? "Active" : "Load map →"}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
