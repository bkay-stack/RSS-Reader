// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import FollowButton from "./FollowButton";
import { setFeedFollowed } from "@/lib/topics/setFeedFollowed";

vi.mock("@/lib/topics/setFeedFollowed", () => ({ setFeedFollowed: vi.fn() }));

const feedUrl = "https://css-tricks.com/feed/";

function setup(isFollowed: boolean) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <FollowButton feedUrl={feedUrl} name="CSS-Tricks" isFollowed={isFollowed} />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

test("shows Following before the save finishes", async () => {
  let finish = () => {};
  vi.mocked(setFeedFollowed).mockReturnValue(
    new Promise((resolve) => {
      finish = () => resolve({ error: null });
    }),
  );
  setup(false);
  await userEvent.click(screen.getByRole("button", { name: "Follow CSS-Tricks" }));

  expect(setFeedFollowed).toHaveBeenCalledWith(feedUrl, true);
  expect(
    screen.getByRole("button", { name: "Following CSS-Tricks" }),
  ).toBeInTheDocument();

  // Finish the save, so it doesn't hold up the next test.
  await act(async () => finish());
});

test.each([
  ["the server says no", () => Promise.resolve({ error: "Couldn't save. Try again." })],
  ["the connection drops", () => Promise.reject(new Error("offline"))],
])("goes back and says so if %s", async (_, answer) => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(setFeedFollowed).mockImplementation(answer);
  setup(true);
  await userEvent.click(screen.getByRole("button", { name: "Following CSS-Tricks" }));

  expect(setFeedFollowed).toHaveBeenCalledWith(feedUrl, false);
  expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't save");
  expect(
    await screen.findByRole("button", { name: "Following CSS-Tricks" }),
  ).toBeInTheDocument();
});
