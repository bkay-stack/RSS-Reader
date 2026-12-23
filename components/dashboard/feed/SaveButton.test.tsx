// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { GuestProvider } from "@/components/shared/GuestProvider";
import ArticlesPage from "./ArticlesPage";
import type { ArticleItem } from "./FeedItem";
import { setItemRead, setItemSaved } from "@/lib/feed/readState";

vi.mock("@/lib/feed/readState", () => ({
  setItemRead: vi.fn(),
  setItemSaved: vi.fn(),
}));

const article: ArticleItem = {
  id: "1",
  title: "Grid tips",
  excerpt: "",
  url: "https://example.com",
  publishedAt: null,
  fetchedAt: "2026-01-01T00:00:00+00:00",
  source: { name: "Feed", siteUrl: "" },
  category: "Design",
  isRead: false,
  isSaved: false,
};

function setup(items = [article], isGuest = false) {
  const client = new QueryClient();
  client.setQueryData(["feed-items", "u1", "oldest"], items);
  render(
    <QueryClientProvider client={client}>
      <GuestProvider isGuest={isGuest}>
        <ArticlesPage title="Saved" summary="" items={items} emptyState="Nothing saved" />
      </GuestProvider>
    </QueryClientProvider>,
  );
  return client;
}

const saveButton = () => screen.getByRole("button", { name: "Save Grid tips" });
const isPressed = (pressed: boolean) =>
  expect(saveButton()).toHaveAttribute("aria-pressed", String(pressed));

beforeEach(() => {
  vi.clearAllMocks();
});

test("fills in before the save finishes, and works from the keyboard", async () => {
  let finish = () => {};
  vi.mocked(setItemSaved).mockReturnValue(
    new Promise((resolve) => {
      finish = () => resolve({ error: null });
    }),
  );
  const client = setup();
  saveButton().focus();
  await userEvent.keyboard("{Enter}");

  expect(setItemSaved).toHaveBeenCalledWith("1", true);
  isPressed(true);

  // The "oldest first" list kept in the browser gets the bookmark too.
  await act(async () => finish());
  expect(client.getQueryData(["feed-items", "u1", "oldest"])).toEqual([
    { ...article, isSaved: true },
  ]);
});

test.each([
  ["the server says no", () => Promise.resolve({ error: "Nope" })],
  ["the connection drops", () => Promise.reject(new Error("offline"))],
])("goes back if %s", async (_, answer) => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(setItemSaved).mockImplementation(answer);
  setup();
  await userEvent.click(saveButton());
  await waitFor(() => isPressed(false));
});

test("unsaves a saved article without opening it or marking it read", async () => {
  vi.mocked(setItemSaved).mockResolvedValue({ error: null });
  setup([{ ...article, isSaved: true }]);
  isPressed(true);
  await userEvent.click(saveButton());
  expect(setItemSaved).toHaveBeenCalledWith("1", false);
  expect(setItemRead).not.toHaveBeenCalled();
});

test("every layout has the button", async () => {
  setup();
  for (const view of ["Card view", "Compact view", "List view"]) {
    await userEvent.click(screen.getByRole("button", { name: view }));
    expect(saveButton()).toBeInTheDocument();
  }
});

test("shows the empty message when nothing is saved", () => {
  setup([]);
  expect(screen.getByText("Nothing saved")).toBeInTheDocument();
});

test("guests see the article, without the button", () => {
  setup([article], true);
  expect(screen.getByRole("link", { name: /Grid tips/ })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /^Save/ })).not.toBeInTheDocument();
});
