"use client";

import { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";

// Asks people who haven't picked topics yet, such as guests who signed up.
export default function TopicsPrompt() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <aside
      aria-label="Pick your topics"
      className="relative flex flex-wrap items-center justify-center gap-3 border-b border-border bg-accent-subtle px-12 py-3 text-center text-sm">
      <p className="text-text-secondary">
        Your feed has our sample topics. Pick the ones you care about.
      </p>

      <Link
        href="/dashboard/settings/topics"
        className="rounded-md bg-accent px-4 py-1.5 font-semibold text-white hover:bg-accent-hover">
        Pick topics
      </Link>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss"
        className="absolute right-4 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary">
        <X size={16} aria-hidden="true" />
      </button>
    </aside>
  );
}
