import type { Metadata } from "next";
import Discover from "@/components/dashboard/discover/Discover";
import { getSources } from "@/components/dashboard/discover/getSources";
import { requireUser } from "@/lib/supabase/requireUser";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Discover" };

export default async function DiscoverPage() {
  const supabase = await createClient();
  // Check the user and load the sources at the same time.
  const [topics] = await Promise.all([getSources(supabase), requireUser()]);

  return <Discover topics={topics} />;
}
