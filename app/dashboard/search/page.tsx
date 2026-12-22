// Search Page

import { Suspense } from "react";

import { requireUser } from "@/lib/supabase/requireUser";
import { createClient } from "@/lib/supabase/server";
import SearchInput from "@/components/dashboard/SearchInput";
import ArticlesPage from "@/components/dashboard/feed/ArticlesPage";
import { getFeedItems } from "@/components/dashboard/feed/getFeedItems";

import type { ArticleItem } from "@/components/dashboard/feed/FeedItem";

type SearchArticleRow = {
  id: string;
  feed_id: string;
  title: string;
  excerpt: string | null;
  url: string;
  published_at: string | null;
  rank: number;
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim().slice(0, 100);

  const supabase = await createClient();

  let results: ArticleItem[] = [];

  if (query.length < 2) {
    await requireUser();
  } else {
    // 1. Find matching articles, and check the user at the same time.
    const [{ data, error }] = await Promise.all([
      supabase.rpc("search_articles", {
        q: query,
        p_limit: 20,
        p_offset: 0,
      }),
      requireUser(),
    ]);

    if (error) throw error;

    // 2. Type the database response.
    const searchRows = (data ?? []) as SearchArticleRow[];

    // 3. Extract matching article IDs.
    const ids: string[] = searchRows.map((article) => article.id);
    console.log("1. rpc rows:", searchRows.length);

    if (ids.length > 0) {
      // 4. Fetch complete UI-ready article objects.
      const items = await getFeedItems(supabase, "newest", { ids });
      console.log("2. after getFeedItems:", items.length);

      // 5. Preserve search relevance order.
      const itemsById = new Map<string, ArticleItem>(
        items.map((item) => [item.id, item]),
      );

      results = ids.flatMap((id) => {
        const item = itemsById.get(id);
        return item ? [item] : [];
      });
    }
  }

  return (
    <>
      <Suspense>
        <SearchInput className="m-3 md:hidden" />
      </Suspense>

      {query.length < 2 ? (
        <p className="px-3 py-2 sm:px-6 sm:py-4 text-text-secondary">
          Type at least 2 characters to search.
        </p>
      ) : results.length === 0 ? (
        <p className="px-3 py-2 sm:px-6 sm:py-4 text-text-secondary">
          No results for &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <ArticlesPage
          title="Search results"
          summary={`${results.length} found`}
          items={results}
        />
      )}
    </>
  );
}
