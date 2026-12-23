"use client";

import { useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { addSource } from "@/components/dashboard/addSource";
import { reloadCachedFeeds } from "@/components/dashboard/feed/feedCache";
import { parseOpml, type ImportFeed } from "@/lib/opml/parseOpml";
import FormMessage from "./FormMessage";

const MAX_FILE_BYTES = 1024 * 1024;
const AT_ONCE = 4; // sources added at the same time

type Preview = {
  added: ImportFeed[]; // sources to add
  duplicates: ImportFeed[]; // already followed
  invalidCount: number;
};

type Step =
  | { name: "pick"; error: string | null }
  | { name: "preview"; preview: Preview }
  | { name: "importing"; done: number; total: number }
  | { name: "done"; summary: string; failed: ImportFeed[] };

const sources = (count: number) => `${count} source${count === 1 ? "" : "s"}`;

// Reads an OPML file, shows what's in it, then follows the new sources.
export default function ImportSources({ followedUrls }: { followedUrls: string[] }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [step, setStep] = useState<Step>({ name: "pick", error: null });

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // so the same file can be picked again
    if (!file) return;

    const result = file.size <= MAX_FILE_BYTES && parseOpml(await file.text());
    if (!result || result.feeds.length === 0) {
      setStep({ name: "pick", error: "We couldn't find any sources in that file." });
      return;
    }

    const followed = new Set(followedUrls);
    setStep({
      name: "preview",
      preview: {
        added: result.feeds.filter((feed) => !followed.has(feed.url)),
        duplicates: result.feeds.filter((feed) => followed.has(feed.url)),
        invalidCount: result.invalidCount,
      },
    });
  }

  async function handleImport({ added, duplicates, invalidCount }: Preview) {
    const waiting = [...added];
    const failed: ImportFeed[] = [];
    let addedCount = 0;
    let skippedCount = duplicates.length;
    let done = 0;
    setStep({ name: "importing", done, total: added.length });

    // Each worker takes the next source until none are left.
    async function work() {
      for (let feed = waiting.shift(); feed; feed = waiting.shift()) {
        const { status } = await addSource(feed);
        if (status === "added") addedCount++;
        else if (status === "duplicate") skippedCount++;
        else failed.push(feed);
        setStep({ name: "importing", done: ++done, total: added.length });
      }
    }
    await Promise.all(Array.from({ length: AT_ONCE }, work));

    const summary = [
      `Added ${sources(addedCount)}.`,
      skippedCount > 0 && `Skipped ${skippedCount} you already follow.`,
      failed.length + invalidCount > 0 &&
        `${sources(failed.length + invalidCount)} couldn't be added.`,
    ];
    setStep({ name: "done", summary: summary.filter(Boolean).join(" "), failed });
    router.refresh();
    await reloadCachedFeeds(queryClient);
  }

  if (step.name === "importing") {
    return (
      <p role="status" className="text-sm text-text-secondary">
        Adding sources: {step.done} of {step.total}. Keep this page open.
      </p>
    );
  }

  if (step.name === "preview") {
    const { added, duplicates, invalidCount } = step.preview;
    return (
      <div className="flex flex-col gap-4">
        <p role="status" className="text-sm text-text-primary">
          {sources(added.length)} to add
          {duplicates.length > 0 && `, ${duplicates.length} you already follow`}
          {invalidCount > 0 && `, ${invalidCount} without a usable address`}.
        </p>

        <ul className="max-h-72 divide-y divide-border overflow-y-auto rounded-md border border-border">
          {[...added, ...duplicates].map((feed) => (
            <li key={feed.url} className="flex items-center justify-between gap-3 px-3 py-2">
              <span className="min-w-0">
                <span className="block truncate text-sm text-text-primary">{feed.title}</span>
                <span className="block truncate text-xs text-text-secondary">{feed.url}</span>
              </span>
              <span className="shrink-0 text-xs text-text-secondary">
                {duplicates.includes(feed) ? "Already followed" : feed.topic}
              </span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-2">
          {added.length > 0 && (
            <button
              type="button"
              onClick={() => handleImport(step.preview)}
              className="cursor-pointer rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent pointer-coarse:py-3">
              Add {sources(added.length)}
            </button>
          )}
          <button
            type="button"
            onClick={() => setStep({ name: "pick", error: null })}
            className="cursor-pointer rounded-md border border-border px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent pointer-coarse:py-3">
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {step.name === "pick" && <FormMessage error={step.error} success={null} />}

      {step.name === "done" && (
        <>
          <p role="status" className="text-sm text-text-primary">{step.summary}</p>
          {step.failed.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-sm text-text-secondary">
              {step.failed.map((feed) => (
                <li key={feed.url} className="break-words">
                  {feed.title} ({feed.url})
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <label className="cursor-pointer self-start rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent pointer-coarse:py-3">
        {step.name === "done" ? "Choose another file" : "Choose a file"}
        <input
          type="file"
          accept=".opml,.xml,text/xml,text/x-opml"
          onChange={handleFile}
          className="sr-only"
        />
      </label>
    </div>
  );
}
