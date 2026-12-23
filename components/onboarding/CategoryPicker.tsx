"use client";

import { useState } from "react";
import {
  Code2,
  Palette,
  Server,
  Newspaper,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { applyOnboardingSelection } from "@/lib/onboarding/applySelection";
import feedsData from "@/data/sample-feeds.json";

// Connects a category NAME (from your JSON) to an icon.
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Frontend: Code2,
  Design: Palette,
  "Backend & DevOps": Server,
  "General Tech": Newspaper,
  "AI & ML": Sparkles,
};
const DEFAULT_ICON = Newspaper; // used if a category name has no match above

const CATEGORY_NAMES = feedsData.categories.map((c) => c.name);

type CategoryPickerProps = {
  initialSelected: string[];
  submitLabel: string;
  onSaved: () => void;
};

export default function CategoryPicker({
  initialSelected,
  submitLabel,
  onSaved,
}: CategoryPickerProps) {
  // Only the topics shown here, so what's saved always matches the screen.
  const [selected, setSelected] = useState(() =>
    CATEGORY_NAMES.filter((name) => initialSelected.includes(name)),
  );
  const [submitting, setSubmitting] = useState(false);
  const [failed, setFailed] = useState<string[]>([]);

  function toggle(name: string) {
    setSelected((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name],
    );
  }

  async function handleSubmit() {
    setSubmitting(true);
    const result = await applyOnboardingSelection(selected);
    setSubmitting(false);
    setFailed(result.failed);
    if (result.failed.length === 0) {
      onSaved();
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="stagger-in flex flex-wrap gap-2">
        {CATEGORY_NAMES.map((name) => {
          const Icon = CATEGORY_ICONS[name] ?? DEFAULT_ICON;
          const isChecked = selected.includes(name);

          return (
            <div key={name}>
              <input
                type="checkbox"
                id={name}
                checked={isChecked}
                onChange={() => toggle(name)}
                className="peer sr-only"
              />
              <label
                htmlFor={name}
                className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm cursor-pointer transition-colors peer-checked:bg-accent-subtle peer-checked:border-accent peer-checked:text-accent">
                <Icon size={16} />
                {name}
              </label>
            </div>
          );
        })}
      </div>

      <button
        onClick={handleSubmit}
        disabled={submitting || selected.length === 0}
        className="mt-auto mb-6 flex h-11 items-center justify-center rounded bg-accent px-4 text-white lg:mt-8 lg:mb-0 lg:self-start">
        {submitting ? "Saving..." : submitLabel}
      </button>

      {failed.length > 0 && (
        <p role="alert" className="text-sm text-error">
          {`Couldn't update: ${failed.join(", ")}. Please try again.`}
        </p>
      )}
    </div>
  );
}
