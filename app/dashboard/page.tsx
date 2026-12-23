import type { Metadata } from "next";
import { Suspense } from "react";
import Feed from "@/components/dashboard/feed/Feed";
import {
  getScopeKey,
  readScope,
} from "@/components/dashboard/feed/feedScope";
import PageSkeleton from "@/components/dashboard/PageSkeleton";

export const metadata: Metadata = { title: "Your feed" };

type DashboardPageProps = {
  searchParams: Promise<{ feed?: string; category?: string }>;
};

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const scope = readScope(await searchParams);

  return (
    <section className="flex flex-col h-full w-full ">
      {/* The key starts a fresh feed for each topic and source. */}
      <Suspense key={getScopeKey(scope)} fallback={<PageSkeleton />}>
        <Feed scope={scope} />
      </Suspense>
    </section>
  );
}
