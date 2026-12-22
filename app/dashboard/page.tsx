import type { Metadata } from "next";
import { Suspense } from "react";
import Feed from "@/components/dashboard/feed/Feed";
import PageSkeleton from "@/components/dashboard/PageSkeleton";

export const metadata: Metadata = { title: "Your feed" };

export default function DashboardPage() {
  return (
    <section className="flex flex-col h-full w-full ">
      <Suspense fallback={<PageSkeleton />}>
        <Feed />
      </Suspense>
    </section>
  );
}
