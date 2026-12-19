"use client";

import { useRef, useState } from "react";
import { IUpload } from "./icons";
import { cx } from "./ui";

/** Click-or-drop file picker. Keyboard accessible (it is a real button). */
export function Dropzone({
  accept,
  multiple,
  onFiles,
  title,
  hint,
  disabled,
  compact,
}: {
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  title: string;
  hint?: string;
  disabled?: boolean;
  compact?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (disabled) return;
        const files = Array.from(e.dataTransfer.files);
        if (files.length) onFiles(multiple ? files : files.slice(0, 1));
      }}
    >
      <button
        type="button"
        disabled={disabled}
        onClick={() => input.current?.click()}
        className={cx(
          "flex w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed text-center transition-colors disabled:opacity-50",
          compact ? "px-4 py-5" : "px-6 py-10",
          over ? "border-cobalt bg-cobalt-mist" : "border-line bg-paper/60 hover:border-cobalt/60 hover:bg-cobalt-mist/40",
        )}
      >
        <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-cobalt shadow-sm">
          <IUpload className="h-5 w-5" />
        </span>
        <span className="font-medium">{title}</span>
        {hint && <span className="max-w-md text-[0.8rem] leading-snug text-muted">{hint}</span>}
      </button>
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length) onFiles(files);
        }}
      />
    </div>
  );
}

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/avif";
export const VIDEO_ACCEPT = "video/mp4,video/webm";
