import { createClient } from "@/lib/supabase/client";
import { getPhotoPath, PHOTO_BUCKET } from "./profilePhoto";
import { checkPhotoFile, shrinkPhoto } from "./shrinkPhoto";

type SaveResult = { error: string | null };

const SIGN_IN_AGAIN = "Please sign in again and retry.";

export async function uploadPhoto(file: File): Promise<SaveResult> {
  const problem = checkPhotoFile(file);
  if (problem) return { error: problem };

  let photo: Blob;
  try {
    photo = await shrinkPhoto(file);
  } catch {
    return { error: "We couldn't open that photo. Please try another one." };
  }

  const failed = "Couldn't upload your photo. Please try again.";
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { error: SIGN_IN_AGAIN };

    const { error: uploadError } = await supabase.storage
      .from(PHOTO_BUCKET)
      .upload(getPhotoPath(user.id), photo, {
        contentType: "image/jpeg",
        cacheControl: "0",
        upsert: true,
      });
    if (uploadError) {
      console.error("photo upload failed:", uploadError);
      return { error: failed };
    }

    return await savePhotoVersion(crypto.randomUUID(), failed);
  } catch (error) {
    console.error("photo upload failed:", error);
    return { error: failed };
  }
}

export async function removePhoto(): Promise<SaveResult> {
  const failed = "Couldn't remove your photo. Please try again.";
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { error: SIGN_IN_AGAIN };

    const { error: removeError } = await supabase.storage
      .from(PHOTO_BUCKET)
      .remove([getPhotoPath(user.id)]);
    if (removeError) {
      console.error("photo removal failed:", removeError);
      return { error: failed };
    }

    return await savePhotoVersion(null, failed);
  } catch (error) {
    console.error("photo removal failed:", error);
    return { error: failed };
  }
}

// Saved on the account itself, so showing the photo needs no extra query.
async function savePhotoVersion(
  version: string | null,
  failed: string,
): Promise<SaveResult> {
  const { error } = await createClient().auth.updateUser({
    data: { photo_version: version },
  });
  if (error) console.error("photo version save failed:", error);
  return { error: error ? failed : null };
}
