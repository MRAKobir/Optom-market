"use client";

import { useCallback, useState } from "react";
import { UploadError } from "@/lib/admin/upload";

export type QueueItem = { key: string; name: string; progress: number; status: "processing" | "uploading" | "done" | "error"; error?: string; preview?: string };

/**
 * Runs uploads with limited concurrency and tracks per-file progress/errors.
 * `task` does the full job for one file (process → upload → register).
 */
export function useUploadQueue(errorText: (code: string) => string, concurrency = 3) {
  const [items, setItems] = useState<QueueItem[]>([]);

  const patch = useCallback((key: string, p: Partial<QueueItem>) => setItems((l) => l.map((i) => (i.key === key ? { ...i, ...p } : i))), []);

  const run = useCallback(
    async (files: File[], task: (file: File, progress: (f: number) => void, setPreview: (url: string) => void) => Promise<void>) => {
      const jobs = files.map((f) => ({ file: f, key: crypto.randomUUID() }));
      setItems((l) => [...l.filter((i) => i.status !== "done"), ...jobs.map((j) => ({ key: j.key, name: j.file.name, progress: 0, status: "processing" as const }))]);
      let ok = 0;
      let next = 0;
      const worker = async () => {
        while (next < jobs.length) {
          const { file, key } = jobs[next++];
          try {
            await task(
              file,
              (f) => patch(key, { status: "uploading", progress: f }),
              (url) => patch(key, { preview: url }),
            );
            patch(key, { status: "done", progress: 1 });
            ok++;
          } catch (e) {
            const code = e instanceof UploadError ? e.code : e instanceof Error && e.message ? e.message : "unknown";
            patch(key, { status: "error", error: errorText(code) });
          }
        }
      };
      await Promise.all(Array.from({ length: Math.min(concurrency, jobs.length) }, worker));
      return ok;
    },
    [errorText, patch, concurrency],
  );

  const clear = useCallback(() => setItems((l) => l.filter((i) => i.status === "uploading" || i.status === "processing")), []);
  return { items, run, clear };
}
