"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { recordStarredVisit } from "@/lib/feed/recordStarredVisit";
import { NEW_STARRED_COUNT_KEY } from "./starredCount";

// The Starred page was opened, so the number in the top bar is no longer blue.
export default function StarredVisit() {
  const queryClient = useQueryClient();

  useEffect(() => {
    recordStarredVisit()
      .then(() => queryClient.invalidateQueries({ queryKey: NEW_STARRED_COUNT_KEY }))
      .catch((error) => console.error("Couldn't save the visit:", error));
  }, [queryClient]);

  return null;
}
