"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import CategoryPicker from "@/components/onboarding/CategoryPicker";

// Settings: change topics, then go back to the updated feed.
export default function TopicsForm({
  initialSelected,
}: {
  initialSelected: string[];
}) {
  const router = useRouter();
  const queryClient = useQueryClient();

  function handleSaved() {
    // Drop the saved list, or the feed would show the old topics' articles.
    queryClient.removeQueries({ queryKey: ["feed-items"] });
    router.push("/dashboard");
  }

  return (
    <CategoryPicker
      initialSelected={initialSelected}
      submitLabel="Save topics"
      onSaved={handleSaved}
    />
  );
}
