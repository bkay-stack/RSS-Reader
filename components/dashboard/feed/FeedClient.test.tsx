// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import FeedClient from "./FeedClient";
import type { ArticleItem } from "./FeedItem";
import { getNewItems, loadNewItems } from "@/lib/feed/lastVisit";
import { markAllRead, setItemRead } from "@/lib/feed/readState";

vi.mock("@/lib/feed/readState", () => ({
  markAllRead: vi.fn(),
  setItemRead: vi.fn(),
  setItemSaved: vi.fn(),
}));
vi.mock("@/lib/feed/lastVisit", () => ({
  getNewItems: vi.fn(async () => ({ count: 0, items: [] })),
  loadNewItems: vi.fn(async () => {}),
  recordVisit: vi.fn(async () => {}),
}));
vi.mock("./RefreshButton", () => ({ default: () => null }));

function article(id: string, isRead = false): ArticleItem {
  return {
    id,
    title: `Article ${id}`,
    excerpt: "",
    url: "https://example.com",
    publishedAt: null,
    fetchedAt: "2026-01-01T00:00:00+00:00",
    source: { name: "Feed", siteUrl: "" },
    category: "Design",
    isRead,
    isSaved: false,
  };
}

function setup({ newCount = 0 } = {}) {
  const client = new QueryClient();
  const page = (items: ArticleItem[]) => (
    <QueryClientProvider client={client}>
      <main>
        <FeedClient
          userId="u1"
          initialItems={items}
          unreadCount={2}
          newCount={newCount}
          loadedAt="2026-01-01T00:00:00.000Z"
          emptyState={null}
        />
      </main>
    </QueryClientProvider>
  );
  const { rerender } = render(page([article("1"), article("2")]));
  // What the server sends after a refresh.
  return { serverSends: (items: ArticleItem[]) => rerender(page(items)) };
}

const unreadDots = () => screen.queryAllByRole("button", { name: "Mark as read" });

// A save we finish by hand. React holds back other updates until it's done.
function slowSave() {
  let finish = () => {};
  const save = new Promise<{ error: null }>((resolve) => {
    finish = () => resolve({ error: null });
  });
  return { save, finish: () => act(async () => finish()) };
}

// The browser's "is it on screen?" check, answered by hand.
let scrollTo: (place: "top" | "down") => void;
beforeEach(() => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(report: (entries: { isIntersecting: boolean }[]) => void) {
        scrollTo = (place) => act(() => report([{ isIntersecting: place === "top" }]));
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test("shows the server's new list, with new articles and read marks", () => {
  const { serverSends } = setup();
  serverSends([article("3"), article("1", true), article("2")]);
  expect(screen.getByText("Article 3")).toBeInTheDocument();
  expect(unreadDots()).toHaveLength(2);
});

test("marks one article before the save finishes", async () => {
  const { save, finish } = slowSave();
  vi.mocked(setItemRead).mockReturnValue(save);
  setup();
  await userEvent.click(unreadDots()[0]);
  expect(unreadDots()).toHaveLength(1);
  await finish();
});

test.each([
  ["the server says no", () => Promise.resolve({ error: "Nope" })],
  ["the connection drops", () => Promise.reject(new Error("offline"))],
])("brings the dot back if %s", async (_, answer) => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(setItemRead).mockImplementation(answer);
  setup();
  await userEvent.click(unreadDots()[0]);
  await waitFor(() => expect(unreadDots()).toHaveLength(2));
});

test("keeps the read mark when sorted by oldest", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ items: [article("9"), article("8")] })),
  );
  vi.mocked(setItemRead).mockResolvedValue({ error: null });
  setup();
  await userEvent.click(screen.getByRole("button", { name: /Sorted by/ }));
  await screen.findByText("Article 9");
  await userEvent.click(unreadDots()[0]);
  await waitFor(() => expect(setItemRead).toHaveBeenCalledWith("9", true));
  expect(unreadDots()).toHaveLength(1);
});

test("mark all read clears every dot before the save finishes", async () => {
  vi.spyOn(window, "confirm").mockReturnValue(true);
  const { save, finish } = slowSave();
  vi.mocked(markAllRead).mockReturnValue(save);
  setup();
  await userEvent.click(screen.getByRole("button", { name: "Mark all read" }));
  expect(unreadDots()).toHaveLength(0);
  await finish();
});

test("the new items pill switches to newest and focuses the first article at once", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ items: [article("9")] })));
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  Element.prototype.scrollTo = vi.fn();
  setup({ newCount: 1 });

  await userEvent.click(screen.getByRole("button", { name: /Sorted by newest/ }));
  await screen.findByText("Article 9");

  // Newest is one click away, so the pill shows even at the top of "oldest".
  // No waiting: these articles are already in the list.
  fireEvent.click(screen.getByRole("button", { name: "1 new article" }));
  expect(screen.queryByText(/new article/)).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Sorted by newest/ })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Article 1/ })).toHaveFocus();
  expect(loadNewItems).not.toHaveBeenCalled();
});

test.each([
  ["keeps them once the server is done", true],
  ["brings the pill back if the server fails", false],
])("shows articles that arrive later before the server answers, and %s", async (_, works) => {
  vi.useFakeTimers();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  Element.prototype.scrollTo = vi.fn();
  const latest = [article("3"), article("1"), article("2")];
  vi.mocked(getNewItems).mockResolvedValue({ count: 1, items: latest });
  let answer = () => {};
  vi.mocked(loadNewItems).mockReturnValue(
    new Promise((resolve, reject) => {
      answer = works ? resolve : () => reject(new Error("offline"));
    }),
  );
  const { serverSends } = setup();

  await act(() => vi.advanceTimersByTimeAsync(5 * 60 * 1000 + 100));
  expect(screen.queryByText("Article 3")).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "1 new article" }));
  expect(screen.getByRole("link", { name: /Article 3/ })).toHaveFocus();
  expect(screen.queryByText(/new article/)).not.toBeInTheDocument();

  await act(async () => answer());
  if (works) {
    serverSends(latest);
    expect(screen.getByText("Article 3")).toBeInTheDocument();
  } else {
    expect(screen.queryByText("Article 3")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1 new article" })).toBeInTheDocument();
  }
});

test("hides the pill at the top, where the new articles are already in view", () => {
  setup({ newCount: 2 });
  expect(screen.queryByText(/new article/)).not.toBeInTheDocument();
  scrollTo("down");
  expect(screen.getByRole("button", { name: "2 new articles" })).toBeInTheDocument();
  scrollTo("top");
  expect(screen.queryByText(/new article/)).not.toBeInTheDocument();
});
