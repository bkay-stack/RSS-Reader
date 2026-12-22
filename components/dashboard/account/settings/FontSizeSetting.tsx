"use client";

import { useTextSize } from "@/components/shared/useTextSize";
import { TEXT_SIZE } from "@/lib/textSize";

// The slider that resizes all text in the app, with a sample below it.
export default function FontSizeSetting() {
  const [textSize, setTextSize] = useTextSize();

  return (
    <div className="space-y-3 p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-text-primary">Font Size</p>
        <span className="rounded bg-accent-subtle px-2 py-1 text-xs font-medium text-accent">
          {textSize}px{textSize === TEXT_SIZE.default && " (default)"}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="text-xs font-bold text-text-secondary">
          A-
        </span>

        <input
          type="range"
          min={TEXT_SIZE.min}
          max={TEXT_SIZE.max}
          step="1"
          value={textSize}
          onChange={(event) => setTextSize(Number(event.target.value))}
          aria-label="Font size"
          aria-valuetext={`${textSize} pixels`}
          className="h-1.5 w-full cursor-pointer accent-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        />

        <span aria-hidden="true" className="text-lg font-bold text-text-secondary">
          A+
        </span>
      </div>

      <div className="rounded-lg bg-bg-secondary p-3">
        <p className="text-sm font-semibold text-text-primary sm:text-base">
          Quick brown fox skips over long RSS feeds
        </p>
        <p className="mt-1 text-sm text-text-secondary">
          Text across the whole app follows this size.
        </p>
      </div>
    </div>
  );
}
