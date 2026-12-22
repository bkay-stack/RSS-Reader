// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { GuestBanner } from "./GuestBanner";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

test("shows the banner after 20 seconds", () => {
  render(<GuestBanner />);

  act(() => vi.advanceTimersByTime(19_999));
  expect(screen.queryByText(/browsing as a guest/i)).toBeNull();

  act(() => vi.advanceTimersByTime(1));
  expect(screen.getByText(/browsing as a guest/i)).toBeTruthy();
});

test("shows the check-your-email message right away", () => {
  render(<GuestBanner pendingEmail="guest@example.com" />);

  expect(screen.getByRole("status").textContent).toContain(
    "guest@example.com",
  );
});
