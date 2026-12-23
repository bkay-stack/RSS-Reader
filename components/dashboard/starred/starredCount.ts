export const STARRED_COUNT_KEY = ["starred-count"];

export async function getStarredCount(): Promise<number> {
  const response = await fetch("/api/starred", { cache: "no-store" });
  if (!response.ok) throw new Error("Couldn't load the starred count");
  const { count }: { count: number } = await response.json();
  return count;
}
