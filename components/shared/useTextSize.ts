"use client";

import { useSyncExternalStore } from "react";
import { TEXT_SIZE, TEXT_SIZE_KEY, TEXT_SIZE_VARIABLE } from "@/lib/textSize";

const CHANGE_EVENT = "text-size-change";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

// The size on <html> is the one in use, even if the browser blocks saving.
function getTextSize() {
  const size = document.documentElement.style.getPropertyValue(
    TEXT_SIZE_VARIABLE,
  );
  return size ? Number(size) : TEXT_SIZE.default;
}

function setTextSize(size: number) {
  document.documentElement.style.setProperty(TEXT_SIZE_VARIABLE, String(size));

  try {
    localStorage.setItem(TEXT_SIZE_KEY, String(size));
  } catch {
    // Saving is blocked: the size still applies until the page is reloaded.
  }

  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useTextSize() {
  const textSize = useSyncExternalStore(
    subscribe,
    getTextSize,
    () => TEXT_SIZE.default, // server and hydration
  );

  return [textSize, setTextSize] as const;
}
