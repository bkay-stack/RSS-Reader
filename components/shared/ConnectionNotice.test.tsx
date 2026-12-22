// @vitest-environment jsdom
import { act, render, screen } from "@testing-library/react";
import { useOffline } from "next/offline";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import ConnectionNotice from "./ConnectionNotice";

vi.mock("next/offline", () => ({ useOffline: vi.fn() }));

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

function setup() {
  vi.mocked(useOffline).mockReturnValue(false);
  const { rerender } = render(<ConnectionNotice />);
  function setOffline(isOffline: boolean) {
    vi.mocked(useOffline).mockReturnValue(isOffline);
    rerender(<ConnectionNotice />);
  }
  return { notice: screen.getByRole("status"), setOffline };
}

test("shows nothing while online", () => {
  const { notice } = setup();
  wait(10_000);
  expect(notice).toBeEmptyDOMElement();
});

test("stays while offline, then says back online and goes away", () => {
  const { notice, setOffline } = setup();
  setOffline(true);
  wait(60_000);
  expect(notice).toHaveTextContent("You're offline");

  setOffline(false);
  expect(notice).toHaveTextContent("Back online");
  wait(3000);
  expect(notice).toBeEmptyDOMElement();
});

test("ignores a very short drop", () => {
  const { notice, setOffline } = setup();
  setOffline(true);
  wait(500);
  setOffline(false);
  wait(10_000);
  expect(notice).toBeEmptyDOMElement();
});

test("stays open if the connection drops again right away", () => {
  const { notice, setOffline } = setup();
  setOffline(true);
  wait(1000);
  setOffline(false);
  wait(1000);
  setOffline(true);
  wait(10_000);
  expect(notice).toHaveTextContent("You're offline");
});
