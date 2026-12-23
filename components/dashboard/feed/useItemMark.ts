"use client";

import { startTransition, useOptimistic } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { setCachedMarks, type ItemMarks } from "./feedCache";

type ItemMarkOptions = {
  itemId: string;
  mark: keyof ItemMarks;
  value: boolean; // what the server says
  save: (itemId: string, next: boolean) => Promise<{ error: string | null }>;
};

// Read and saved marks: shows the new value right away, then saves it.
// If the save fails, it goes back by itself.
export function useItemMark({ itemId, mark, value, save }: ItemMarkOptions) {
  const queryClient = useQueryClient();
  const [shown, setShown] = useOptimistic(value);

  function saveMark(next: boolean) {
    startTransition(async () => {
      setShown(next);
      try {
        const { error } = await save(itemId, next);
        if (!error) setCachedMarks(queryClient, { [mark]: next }, { itemIds: [itemId] });
      } catch (error) {
        console.error(`Couldn't save the ${mark} mark:`, error);
      }
    });
  }

  return [shown, saveMark] as const;
}
