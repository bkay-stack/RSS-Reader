// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import RefreshButton from "./RefreshButton";
import { useRefreshFeeds } from "./useRefreshFeeds";

vi.mock("./useRefreshFeeds", () => ({ useRefreshFeeds: vi.fn() }));

function setup(state = {}) {
  const mutate = vi.fn();
  vi.mocked(useRefreshFeeds).mockReturnValue({
    mutate, isPending: false, isError: false, data: undefined, ...state,
  } as unknown as ReturnType<typeof useRefreshFeeds>);
  render(<RefreshButton onNewItems={async () => {}} />);
  return { mutate, button: screen.getByRole("button", { name: "Refresh posts" }) };
}

test("refreshes on click", async () => {
  const { mutate, button } = setup();
  await userEvent.click(button);
  expect(mutate).toHaveBeenCalledOnce();
});

test("is disabled while refreshing", () => {
  expect(setup({ isPending: true }).button).toBeDisabled();
});

test("shows an error", () => {
  setup({ isError: true });
  expect(screen.getByRole("alert")).toHaveTextContent("Couldn't refresh");
});

test("announces new posts", () => {
  setup({ data: { newCount: 3 } });
  expect(screen.getByRole("status")).toHaveTextContent("3 new posts loaded.");
});
