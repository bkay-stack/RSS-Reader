import { getPhotoPath, PHOTO_BUCKET } from "@/lib/account/profilePhoto";
import { createClient } from "@/lib/supabase/server";

// Sends the signed-in user their own photo. Nobody else can ask for it.
export async function GET() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (!data) return new Response(null, { status: 401 });

  const { data: photo } = await supabase.storage
    .from(PHOTO_BUCKET)
    .download(getPhotoPath(data.claims.sub));

  if (!photo) return new Response(null, { status: 404 });

  return new Response(photo, {
    headers: {
      "Content-Type": "image/jpeg",
      // Only this browser may keep it. A new photo gets a new address.
      "Cache-Control": "private, max-age=86400",
    },
  });
}
