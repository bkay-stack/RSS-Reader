"use client";

import { useSyncExternalStore } from "react";
import { useOffline } from "next/offline";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

// Two signs of being offline:
// - isDisconnected: the browser says there's no network, like when Wi-Fi goes off.
// - isUnreachable: Next.js couldn't get through, even if the browser says "online".
export function useConnection() {
  const isUnreachable = useOffline();
  const isDisconnected = useSyncExternalStore(
    subscribe,
    () => !navigator.onLine,
    () => false, // server and hydration
  );

  return { isDisconnected, isUnreachable };
}
