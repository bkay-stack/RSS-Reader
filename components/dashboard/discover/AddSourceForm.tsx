"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import FormField from "@/components/dashboard/account/settings/FormField";
import FormMessage from "@/components/dashboard/account/settings/FormMessage";
import { addSource } from "@/components/dashboard/addSource";
import { reloadCachedFeeds } from "@/components/dashboard/feed/feedCache";

// Adds any RSS or Atom feed by its address, under a topic you pick or type.
export default function AddSourceForm({ topicNames }: { topicNames: string[] }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [url, setUrl] = useState("");
  const [topic, setTopic] = useState("");

  const { mutate, data, isPending } = useMutation({
    mutationFn: addSource,
    onSuccess: async (result) => {
      if (result.status !== "added") return;
      setUrl("");
      router.refresh();
      await reloadCachedFeeds(queryClient);
    },
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    mutate({ url, topic });
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Add a source"
      className="flex flex-col gap-4 rounded-lg border border-border p-3 sm:p-4">
      <div>
        <h2 className="font-semibold text-text-primary">Add your own source</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Paste the address of a feed, or of a website that has one.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="source-url"
          label="Address"
          inputMode="url"
          autoComplete="off"
          placeholder="example.com/feed"
          required
          maxLength={2000}
          value={url}
          onChange={(event) => setUrl(event.target.value)}
        />
        <FormField
          id="source-topic"
          label="Topic"
          list="topic-names"
          autoComplete="off"
          placeholder="Pick one or type a new one"
          required
          maxLength={50}
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
        />
        <datalist id="topic-names">
          {topicNames.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="cursor-pointer self-start rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60 pointer-coarse:py-3">
        {isPending ? "Adding..." : "Add source"}
      </button>

      {!isPending && data && (
        <FormMessage
          error={data.status === "error" ? data.error : null}
          success={
            data.status === "added"
              ? `Added ${data.title}.`
              : data.status === "duplicate"
                ? `You already follow ${data.title}.`
                : null
          }
        />
      )}
    </form>
  );
}
