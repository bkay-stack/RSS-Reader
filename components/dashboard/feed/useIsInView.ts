"use client";

import { useEffect, useRef, useState } from "react";

// Is this part of the page on screen? Starts as yes: the feed opens at the top.
export function useIsInView() {
  const ref = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(true);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver((entries) => {
      // The last entry is where things are now.
      setIsInView(entries[entries.length - 1].isIntersecting);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return { ref, isInView };
}
