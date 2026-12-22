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
  vi.restoreAllMocks();
});

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

function setup() {
  vi.mocked(useOffline).mockReturnValue(false);
  const { rerender } = render(<ConnectionNotice />);

  // Wi-Fi off or on, as the browser reports it.
  function setWifi(isOn: boolean) {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(isOn);
    act(() => window.dispatchEvent(new Event(isOn ? "online" : "offline")));
  }

  // Next.js can or can't get through to the site.
  function setReachable(isReachable: boolean) {
    vi.mocked(useOffline).mockReturnValue(!isReachable);
    rerender(<ConnectionNotice />);
  }

  return { notice: screen.getByRole("status"), setWifi, setReachable };
}

test("shows nothing while online", () => {
  const { notice } = setup();
  wait(10_000);
  expect(notice).toBeEmptyDOMElement();
});

// On localhost the site still answers without Wi-Fi.
test("shows right away when Wi-Fi goes off, even if the site still answers", () => {
  const { notice, setWifi } = setup();
  setWifi(false);
  wait(0);
  expect(notice).toHaveTextContent("You're offline");
  wait(60_000);
  expect(notice).toHaveTextContent("You're offline");
});

test("says back online, then goes away", () => {
  const { notice, setWifi } = setup();
  setWifi(false);
  wait(0);
  setWifi(true);
  expect(notice).toHaveTextContent("Back online");
  wait(3000);
  expect(notice).toBeEmptyDOMElement();
});

test("stays offline until the site can be reached again", () => {
  const { notice, setWifi, setReachable } = setup();
  setWifi(false);
  setReachable(false);
  wait(0);
  setWifi(true);
  wait(10_000);
  expect(notice).toHaveTextContent("You're offline");
  setReachable(true);
  expect(notice).toHaveTextContent("Back online");
});

test("notices when the browser says online but nothing gets through", () => {
  const { notice, setReachable } = setup();
  setReachable(false);
  wait(1000);
  expect(notice).toHaveTextContent("You're offline");
});

test("ignores one failed request", () => {
  const { notice, setReachable } = setup();
  setReachable(false);
  wait(500);
  setReachable(true);
  wait(10_000);
  expect(notice).toBeEmptyDOMElement();
});

test("stays open if the connection drops again right away", () => {
  const { notice, setWifi } = setup();
  setWifi(false);
  wait(0);
  setWifi(true);
  wait(1000);
  setWifi(false);
  wait(10_000);
  expect(notice).toHaveTextContent("You're offline");
});
