// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import Discover from "./Discover";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/topics/setFeedStarred", () => ({ setFeedStarred: vi.fn() }));
vi.mock("@/lib/topics/setFeedFollowed", () => ({ setFeedFollowed: vi.fn() }));

const source = {
  feedUrl: "https://example.com/feed",
  siteUrl: "https://example.com",
  name: "Example",
  description: "",
  isFollowed: true,
  isStarred: false,
};

function setup(isGuest: boolean) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Discover
        topics={[{ name: "Design", sources: [source] }]}
        ownTopicNames={["Design"]}
        isGuest={isGuest}
      />
    </QueryClientProvider>,
  );
}

const starButton = () => screen.queryByRole("button", { name: "Star Example" });

test("members can star a source they follow", () => {
  setup(false);
  expect(starButton()).toBeInTheDocument();
});

test("guests can't, and are pointed to sign-up", () => {
  setup(true);
  expect(starButton()).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Create an account" })).toHaveAttribute(
    "href",
    "/auth/sign-up",
  );
});
