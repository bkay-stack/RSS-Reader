// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import FeedClient from "./FeedClient";
import type { ArticleItem } from "./FeedItem";
import { getNewItems, loadNewItems } from "@/lib/feed/lastVisit";
import { refreshFeeds } from "@/lib/feed/refreshFeeds";
import { markAllRead, setItemRead } from "@/lib/feed/readState";

vi.mock("@/lib/feed/readState", () => ({
  markAllRead: vi.fn(),
  setItemRead: vi.fn(),
  setItemSaved: vi.fn(),
}));
vi.mock("@/lib/feed/lastVisit", () => ({
  getNewItems: vi.fn(async () => []),
  loadNewItems: vi.fn(async () => {}),
  recordVisit: vi.fn(async () => {}),
}));
vi.mock("@/lib/feed/refreshFeeds", () => ({ refreshFeeds: vi.fn() }));

const LAST_VISIT = "2026-01-01T12:00:00+00:00";
const BEFORE_VISIT = "2026-01-01T00:00:00+00:00";
const AFTER_VISIT = "2026-01-02T00:00:00+00:00";

function article(id: string, isRead = false, fetchedAt = BEFORE_VISIT): ArticleItem {
  return {
    id,
    title: `Article ${id}`,
    excerpt: "",
    url: "https://example.com",
    publishedAt: null,
    fetchedAt,
    source: { name: "Feed", siteUrl: "" },
    category: "Design",
    isRead,
    isSaved: false,
  };
}

function setup(first = [article("1"), article("2")]) {
  const client = new QueryClient();
  const page = (items: ArticleItem[], loadedAt: string) => (
    <QueryClientProvider client={client}>
      <main>
        <FeedClient
          userId="u1"
          title="All Items"
          scope={{}}
          initialItems={items}
          unreadCount={2}
          lastVisit={LAST_VISIT}
          loadedAt={loadedAt}
          emptyState={null}
        />
      </main>
    </QueryClientProvider>
  );
  const { rerender } = render(page(first, "2026-01-03T00:00:00.000Z"));
  // What the server sends after a refresh.
  return {
    serverSends: (items: ArticleItem[]) =>
      rerender(page(items, "2026-01-03T00:01:00.000Z")),
  };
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

// jsdom can't scroll.
function stubScrolling() {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  Element.prototype.scrollTo = vi.fn();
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

test("shows the server's new read marks", () => {
  const { serverSends } = setup();
  serverSends([article("1", true), article("2")]);
  expect(unreadDots()).toHaveLength(1);
});

test("a redraw keeps the pill, and holds new articles back until the click", async () => {
  stubScrolling();
  const { serverSends } = setup();
  // What opening, saving or marking an article does.
  serverSends([article("3"), article("1", true), article("2")]);
  expect(screen.queryByText("Article 3")).not.toBeInTheDocument();
  expect(unreadDots()).toHaveLength(1);

  await userEvent.click(screen.getByRole("button", { name: "1 new article" }));
  await waitFor(
    () => expect(screen.getByRole("link", { name: /Article 3/ })).toHaveFocus(),
    { timeout: 3000 },
  );
  expect(screen.queryByText(/new article/)).not.toBeInTheDocument();
});

test("the pill scrolls up, shows a spinner, then the newest articles", async () => {
  vi.useFakeTimers();
  stubScrolling();
  let answer: (items: ArticleItem[]) => void = () => {};
  vi.mocked(getNewItems).mockReturnValueOnce(new Promise((done) => (answer = done)));
  const { serverSends } = setup();
  serverSends([article("3"), article("1"), article("2")]);

  fireEvent.click(screen.getByRole("button", { name: "1 new article" }));
  expect(Element.prototype.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
  expect(screen.getByText("Loading new posts...")).toBeInTheDocument();
  expect(screen.queryByText(/new article/)).not.toBeInTheDocument();

  // Still loading, so the spinner stays.
  await act(() => vi.advanceTimersByTimeAsync(2000));
  expect(screen.getByText("Loading new posts...")).toBeInTheDocument();

  // Article 4 arrived after the pill counted.
  await act(async () => answer([article("4"), article("3"), article("1"), article("2")]));
  await act(() => vi.advanceTimersByTimeAsync(0));
  expect(screen.queryByText("Loading new posts...")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Article 4/ })).toHaveFocus();
});

test("the pill shows the articles it has when the server doesn't answer", async () => {
  vi.useFakeTimers();
  stubScrolling();
  vi.mocked(getNewItems).mockReturnValueOnce(new Promise(() => {}));
  const { serverSends } = setup();
  serverSends([article("3"), article("1"), article("2")]);

  fireEvent.click(screen.getByRole("button", { name: "1 new article" }));
  await act(() => vi.advanceTimersByTimeAsync(8000));
  expect(screen.queryByText("Loading new posts...")).not.toBeInTheDocument();
  expect(screen.getByText("Article 3")).toBeInTheDocument();
});

test("keeps the read mark on an article that new ones pushed out of the server's list", async () => {
  vi.mocked(setItemRead).mockResolvedValue({ error: null });
  const { serverSends } = setup();
  serverSends([article("3"), article("1")]);
  await userEvent.click(unreadDots()[1]);
  await waitFor(() => expect(setItemRead).toHaveBeenCalledWith("2", true));
  expect(screen.getByText("Article 2")).toBeInTheDocument();
  expect(unreadDots()).toHaveLength(1);
});

test("the refresh button shows what it found, without the pill", async () => {
  vi.mocked(refreshFeeds).mockResolvedValue({ newCount: 1 });
  vi.mocked(getNewItems).mockResolvedValueOnce([article("3"), article("1"), article("2")]);
  setup();
  await userEvent.click(screen.getByRole("button", { name: "Refresh posts" }));
  expect(await screen.findByText("Article 3")).toBeInTheDocument();
  expect(screen.queryByText(/new article/)).not.toBeInTheDocument();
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

test("the new items pill switches to newest and focuses the first article", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ items: [article("9")] })));
  stubScrolling();
  setup([article("1", false, AFTER_VISIT), article("2")]);

  await userEvent.click(screen.getByRole("button", { name: /Sorted by newest/ }));
  await screen.findByText("Article 9");

  // Newest is one click away, so the pill shows even at the top of "oldest".
  await userEvent.click(screen.getByRole("button", { name: "1 new article" }));
  expect(screen.queryByText(/new article/)).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Sorted by newest/ })).toBeInTheDocument();
  await waitFor(
    () => expect(screen.getByRole("link", { name: /Article 1/ })).toHaveFocus(),
    { timeout: 3000 },
  );
  // Saves the visit, so the browser's Back button doesn't bring the pill back.
  expect(loadNewItems).toHaveBeenCalled();
});

test.each([
  ["the server answers", () => Promise.resolve()],
  ["the server fails", () => Promise.reject(new Error("offline"))],
])("shows articles that arrive later, and keeps them when %s", async (_, answer) => {
  vi.useFakeTimers();
  vi.spyOn(console, "error").mockImplementation(() => {});
  stubScrolling();
  vi.mocked(getNewItems).mockResolvedValueOnce([article("3"), article("1"), article("2")]);
  vi.mocked(loadNewItems).mockImplementationOnce(answer);
  setup();

  await act(() => vi.advanceTimersByTimeAsync(5 * 60 * 1000 + 100));
  expect(screen.queryByText("Article 3")).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "1 new article" }));
  await act(() => vi.advanceTimersByTimeAsync(1100));
  expect(screen.getByRole("link", { name: /Article 3/ })).toHaveFocus();

  await act(() => vi.advanceTimersByTimeAsync(100));
  expect(screen.getByText("Article 3")).toBeInTheDocument();
  expect(screen.queryByText(/new article/)).not.toBeInTheDocument();
});

test("hides the pill at the top, where the new articles are already in view", () => {
  setup([
    article("1", false, AFTER_VISIT),
    article("2", false, AFTER_VISIT),
    article("3"),
  ]);
  expect(screen.queryByText(/new article/)).not.toBeInTheDocument();
  scrollTo("down");
  expect(screen.getByRole("button", { name: "2 new articles" })).toBeInTheDocument();
  scrollTo("top");
  expect(screen.queryByText(/new article/)).not.toBeInTheDocument();
});

test("load more adds the next page, without repeats, and stops at the end", async () => {
  const firstPage = Array.from({ length: 24 }, (_, i) => article(`n${i}`));
  const fetchPage = vi.fn(async (url: string) => {
    void url;
    return Response.json({ items: [article("n23"), article("older")] });
  });
  vi.stubGlobal("fetch", fetchPage);
  setup(firstPage);

  await userEvent.click(screen.getByRole("button", { name: "Load more" }));
  expect(await screen.findByText("Article older")).toBeInTheDocument();
  expect(fetchPage.mock.calls[0][0]).toContain("offset=24");
  expect(screen.getAllByRole("article")).toHaveLength(25);
  expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
});

test("a short list has no load more button", () => {
  setup();
  expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
});
