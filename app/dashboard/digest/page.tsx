import type { Metadata } from "next";
import Digest from "@/components/dashboard/digest/Digest";
import { getDigest } from "@/components/dashboard/digest/getDigest";
import { requireUser } from "@/lib/supabase/requireUser";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Digest" };

export default async function DigestPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const range = (await searchParams).range === "week" ? "week" : "day";

  const supabase = await createClient();
  // Check the user and load the articles at the same time.
  const [topics] = await Promise.all([
    getDigest(supabase, range),
    requireUser(),
  ]);

  return <Digest topics={topics} range={range} />;
}
