// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import StarredLink from "./StarredLink";
import { getNewStarredCount } from "./starredCount";

vi.mock("./starredCount", () => ({
  NEW_STARRED_COUNT_KEY: ["new-starred-count"],
  getNewStarredCount: vi.fn(),
}));

afterEach(cleanup);

function showLink(count: number, newCount: number) {
  vi.mocked(getNewStarredCount).mockResolvedValue(newCount);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <StarredLink count={count} />
    </QueryClientProvider>,
  );
}

test("shows how many sources are starred", () => {
  showLink(3, 0);
  expect(screen.getByRole("link", { name: "Starred sources, 3" })).toBeTruthy();
  expect(screen.getByText("3")).toBeTruthy();
});

test("keeps that number when there are new articles", async () => {
  showLink(3, 12);
  await screen.findByRole("link", { name: "Starred sources, 3, 12 new articles" });
  expect(screen.getByText("3")).toBeTruthy();
});

test("shows no number without starred sources", () => {
  showLink(0, 0);
  expect(screen.queryByText("0")).toBeNull();
});
