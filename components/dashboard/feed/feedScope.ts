import { z } from "zod";
import type { ReadScope } from "@/lib/feed/readState";

// Which articles a feed page shows: one source, one topic, or everything if empty.
// It's in the page address (?feed= or ?category=), so links and Back work.
const scopeSchema = z
  .object({ feed: z.uuid().optional(), category: z.uuid().optional() })
  .transform(({ feed, category }): ReadScope => {
    if (feed) return { feedId: feed };
    return category ? { categoryId: category } : {};
  });

type AddressParams = { feed?: unknown; category?: unknown };

// A broken address shows everything.
export function readScope({ feed, category }: AddressParams): ReadScope {
  return scopeSchema.safeParse({ feed, category }).data ?? {};
}

export function scopeParams({ feedId, categoryId }: ReadScope): string {
  if (feedId) return `feed=${feedId}`;
  return categoryId ? `category=${categoryId}` : "";
}

export const scopeHref = (scope: ReadScope) => `/dashboard?${scopeParams(scope)}`;

export const getScopeKey = ({ feedId, categoryId }: ReadScope) =>
  feedId ?? categoryId ?? "all";
