"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { recordStarredVisit } from "@/lib/feed/recordStarredVisit";
import { STARRED_COUNT_KEY } from "./starredCount";

// Clears the badge when the Starred page opens.
export default function StarredVisit() {
  const queryClient = useQueryClient();

  useEffect(() => {
    recordStarredVisit()
      .then(() => queryClient.invalidateQueries({ queryKey: STARRED_COUNT_KEY }))
      .catch((error) => console.error("Couldn't save the visit:", error));
  }, [queryClient]);

  return null;
}
