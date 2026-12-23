// How many new articles the starred sources have.
export const NEW_STARRED_COUNT_KEY = ["new-starred-count"];

export async function getNewStarredCount(): Promise<number> {
  const response = await fetch("/api/starred", { cache: "no-store" });
  if (!response.ok) throw new Error("Couldn't load the starred count");
  const { count }: { count: number } = await response.json();
  return count;
}
