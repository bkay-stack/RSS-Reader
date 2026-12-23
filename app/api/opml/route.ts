import { getUserTopics } from "@/lib/opml/getUserTopics";
import { buildOpml } from "@/lib/opml/buildOpml";
import { createClient } from "@/lib/supabase/server";

// Downloads the user's sources as an OPML file.
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("You're signed out.", { status: 401 });

  const now = new Date();
  const file = buildOpml(await getUserTopics(supabase), now);

  return new Response(file, {
    headers: {
      "Content-Type": "text/x-opml; charset=utf-8",
      "Content-Disposition": `attachment; filename="frontpage-${now.toISOString().slice(0, 10)}.opml"`,
      "Cache-Control": "no-store",
    },
  });
}
