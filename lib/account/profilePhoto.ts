// Where a user's photo is stored. The access rules only allow this exact path
// (see supabase/migrations/20261223100000_profile_photos.sql).
export const PHOTO_BUCKET = "profile-photos";

export function getPhotoPath(userId: string): string {
  return `${userId}/photo.jpg`;
}

// The version changes with every upload, so browsers never show the old photo.
export function getPhotoUrl(version: unknown): string | null {
  return typeof version === "string" && version
    ? `/api/profile-photo?v=${encodeURIComponent(version)}`
    : null;
}
