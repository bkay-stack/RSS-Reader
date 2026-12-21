// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import FeedViewToggle from "./FeedViewToggle";

test("presses only the current view", () => {
  render(<FeedViewToggle view="list" onViewChange={vi.fn()} />);
  expect(screen.getByRole("button", { pressed: true })).toHaveAccessibleName("List view");
});

test("reports the chosen view", async () => {
  const onViewChange = vi.fn();
  render(<FeedViewToggle view="list" onViewChange={onViewChange} />);
  await userEvent.click(screen.getByRole("button", { name: "Compact view" }));
  expect(onViewChange).toHaveBeenCalledWith("compact");
});
