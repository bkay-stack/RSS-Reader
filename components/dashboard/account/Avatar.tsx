"use client";

import { useState, type ReactNode } from "react";

type AvatarProps = {
  photoUrl: string | null;
  // Shown when there's no photo, or it can't load.
  fallback: ReactNode;
  className: string;
};

// The round picture. Decorative: the user's name is always next to it.
export default function Avatar({ photoUrl, fallback, className }: AvatarProps) {
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  const showPhoto = photoUrl !== null && photoUrl !== brokenUrl;

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-bg-tertiary ${className}`}>
      {showPhoto ? (
        // eslint-disable-next-line @next/next/no-img-element -- private and already small
        <img
          src={photoUrl}
          alt=""
          // It may have failed before React was ready to hear about it.
          ref={(img) => {
            if (img?.complete && img.naturalWidth === 0) setBrokenUrl(photoUrl);
          }}
          onError={() => setBrokenUrl(photoUrl)}
          className="h-full w-full object-cover"
        />
      ) : (
        fallback
      )}
    </span>
  );
}
