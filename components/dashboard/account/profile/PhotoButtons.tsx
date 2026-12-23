"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { removePhoto, uploadPhoto } from "@/lib/account/savePhoto";
import { PHOTO_TYPES } from "@/lib/account/shrinkPhoto";
import FormMessage from "../settings/FormMessage";

const SUCCESS_SHOWN_MS = 5000;

export default function PhotoButtons({ hasPhoto }: { hasPhoto: boolean }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [busy, setBusy] = useState<"upload" | "remove" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // The success message goes away by itself. Errors stay until the next try.
  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(null), SUCCESS_SHOWN_MS);
    return () => clearTimeout(timer);
  }, [success]);

  async function save(
    kind: "upload" | "remove",
    action: () => Promise<{ error: string | null }>,
    message: string,
  ) {
    setBusy(kind);
    setError(null);
    setSuccess(null);

    const { error: saveError } = await action();

    setBusy(null);
    if (saveError) {
      setError(saveError);
      return;
    }
    setSuccess(message);
    // Updates the photo here and in the top bar.
    router.refresh();
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Lets them pick the same file again after an error.
    event.target.value = "";
    if (file) save("upload", () => uploadPhoto(file), "Photo saved.");
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={PHOTO_TYPES.join(",")}
          onChange={handleChange}
          aria-label="Choose a profile photo"
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy !== null}
          className="rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50">
          {busy === "upload"
            ? "Uploading..."
            : hasPhoto
              ? "Change photo"
              : "Upload photo"}
        </button>

        {hasPhoto && (
          <button
            type="button"
            onClick={() => save("remove", removePhoto, "Photo removed.")}
            disabled={busy !== null}
            className="rounded-md px-4 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text-primary focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50">
            {busy === "remove" ? "Removing..." : "Remove"}
          </button>
        )}
      </div>

      <FormMessage error={error} success={success} />
    </div>
  );
}
