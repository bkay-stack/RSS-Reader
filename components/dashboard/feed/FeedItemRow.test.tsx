// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { SettingsProvider } from "@/components/shared/SettingsProvider";
import { defaultSettings } from "@/lib/settings";
import { setItemRead } from "@/lib/feed/readState";
import FeedItemRow from "./FeedItemRow";

vi.mock("@/lib/feed/readState", () => ({ setItemRead: vi.fn(), setItemSaved: vi.fn() }));

const sendBeacon = vi.fn();
beforeEach(() => {
  Object.defineProperty(navigator, "sendBeacon", { value: sendBeacon, configurable: true });
  vi.mocked(setItemRead).mockResolvedValue({ error: null });
});

function openArticle(openInNewTab: boolean) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <SettingsProvider initialSettings={{ ...defaultSettings, openInNewTab }}>
        <FeedItemRow itemId="1" title="A" url="#a" isRead={false} isSaved={false} view="list">
          A
        </FeedItemRow>
      </SettingsProvider>
    </QueryClientProvider>,
  );
  const link = screen.getByRole("link");
  fireEvent.click(link);
  return link;
}

test("opens in a new tab by default", () => {
  expect(openArticle(true)).toHaveAttribute("target", "_blank");
  expect(setItemRead).toHaveBeenCalledWith("1", true);
  expect(sendBeacon).not.toHaveBeenCalled();
});

test("in the same tab, saves the read mark in a way that survives leaving", () => {
  expect(openArticle(false)).not.toHaveAttribute("target");
  expect(sendBeacon).toHaveBeenCalledWith("/api/read", JSON.stringify({ itemIds: ["1"] }));
});
