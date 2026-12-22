"use client";

import { useEffect, useState } from "react";
import { useOffline } from "next/offline";
import { Wifi, WifiOff } from "lucide-react";

const OPEN_AFTER_MS = 1000; // skips drops too short to matter
const CLOSE_AFTER_MS = 3000; // how long "Back online" stays

// A small note at the bottom of the page when the connection drops, and when it returns.
export default function ConnectionNotice() {
  const isOffline = useOffline();
  const [isOpen, setIsOpen] = useState(false);

  // Open a moment after going offline, and close a moment after coming back.
  useEffect(() => {
    if (isOpen === isOffline) return;
    const timer = setTimeout(
      () => setIsOpen(isOffline),
      isOffline ? OPEN_AFTER_MS : CLOSE_AFTER_MS,
    );
    return () => clearTimeout(timer);
  }, [isOpen, isOffline]);

  const Icon = isOffline ? WifiOff : Wifi;

  return (
    // Always on the page, so screen readers hear the note when it appears.
    // Clicks go through it to the page.
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      {isOpen && (
        <p className="flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-primary shadow-md transition duration-300 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none">
          <Icon
            size={14}
            aria-hidden="true"
            className={`shrink-0 ${isOffline ? "text-warning" : "text-success"}`}
          />
          {isOffline ? "You're offline" : "Back online"}
        </p>
      )}
    </div>
  );
}
