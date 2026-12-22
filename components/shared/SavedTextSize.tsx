"use client";

import { useLayoutEffect } from "react";
import {
  TEXT_SIZE,
  TEXT_SIZE_KEY,
  TEXT_SIZE_VARIABLE,
  textSizeScript,
} from "@/lib/textSize";

// Puts the saved text size on <html>. The script does it before the page is drawn.
// After a server error, React rebuilds <html> without running scripts, so the effect does it again.
export default function SavedTextSize() {
  useLayoutEffect(() => {
    try {
      const size = Number(localStorage.getItem(TEXT_SIZE_KEY));
      if (size >= TEXT_SIZE.min && size <= TEXT_SIZE.max) {
        document.documentElement.style.setProperty(
          TEXT_SIZE_VARIABLE,
          String(size),
        );
      }
    } catch {
      // Saved settings are blocked, so the default size stays.
    }
  }, []);

  return <script dangerouslySetInnerHTML={{ __html: textSizeScript }} />;
}
