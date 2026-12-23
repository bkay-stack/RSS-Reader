"use client";

import { startTransition, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { setItemsRead } from "@/lib/feed/readState";
import { setCachedMarks } from "./feedCache";
import type { ArticleItem } from "./FeedItem";

// Saves the articles together once scrolling pauses, not one by one.
const SAVE_AFTER_MS = 800;

// "Mark as read on scroll": articles that leave through the top become read.
// Put the ref on the element around the list.
export function useReadOnScroll(items: ArticleItem[], isOn: boolean) {
  const listRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  // The latest unread articles, for the observer below.
  const unreadIds = useRef(new Set<string>());
  useEffect(() => {
    unreadIds.current = new Set(
      items.filter((item) => !item.isRead).map((item) => item.id),
    );
  }, [items]);

  // Watch again when the articles on the page change, not on every redraw.
  const articleIds = items.map((item) => item.id).join();

  useEffect(() => {
    const list = listRef.current;
    if (!isOn || !list) return;

    const onScreen = new Set<Element>();
    const passed = new Set<string>();
    let timer: ReturnType<typeof setTimeout> | undefined;

    function save() {
      const itemIds = [...passed];
      passed.clear();
      if (itemIds.length === 0) return;

      startTransition(async () => {
        try {
          const { error } = await setItemsRead(itemIds);
          if (!error) setCachedMarks(queryClient, { isRead: true }, { itemIds });
        } catch (error) {
          console.error("Couldn't mark the articles as read:", error);
        }
      });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting, boundingClientRect, rootBounds } of entries) {
          if (isIntersecting) {
            onScreen.add(target);
            continue;
          }
          // Only articles the reader had in view, and that left through the top.
          const wasOnScreen = onScreen.delete(target);
          const isAbove = rootBounds !== null && boundingClientRect.bottom <= rootBounds.top;
          const id = (target as HTMLElement).dataset.itemId;
          if (wasOnScreen && isAbove && id && unreadIds.current.has(id)) passed.add(id);
        }
        clearTimeout(timer);
        timer = setTimeout(save, SAVE_AFTER_MS);
      },
      { root: list.closest("main") },
    );
    list
      .querySelectorAll("[data-item-id]")
      .forEach((article) => observer.observe(article));

    return () => {
      observer.disconnect();
      clearTimeout(timer);
      save(); // leaving the page: don't lose the last ones
    };
  }, [articleIds, isOn, queryClient]);

  return listRef;
}
