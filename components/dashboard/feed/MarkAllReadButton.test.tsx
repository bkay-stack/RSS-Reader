// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import MarkAllReadButton from "./MarkAllReadButton";
import { markAllRead } from "@/lib/feed/readState";

vi.mock("@/lib/feed/readState", () => ({ markAllRead: vi.fn() }));

function renderButton(unreadCount: number, onMarkAllRead?: () => void) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MarkAllReadButton
        unreadCount={unreadCount}
        onMarkAllRead={onMarkAllRead}
      />
    </QueryClientProvider>,
  );
}

async function clickAndAnswer(answer: boolean, onMarkAllRead?: () => void) {
  vi.spyOn(window, "confirm").mockReturnValue(answer);
  renderButton(5, onMarkAllRead);
  await userEvent.click(screen.getByRole("button", { name: "Mark all read" }));
}

test("does nothing if you cancel", async () => {
  await clickAndAnswer(false);
  expect(markAllRead).not.toHaveBeenCalled();
});

test("marks everything read", async () => {
  vi.mocked(markAllRead).mockResolvedValue({ error: null });
  await clickAndAnswer(true);
  expect(markAllRead).toHaveBeenCalledWith(true, undefined);
  expect(await screen.findByText("All items marked as read.")).toBeInTheDocument();
});

test("shows the server error", async () => {
  vi.mocked(markAllRead).mockResolvedValue({ error: "Nope" });
  await clickAndAnswer(true);
  expect(await screen.findByRole("alert")).toHaveTextContent("Nope");
});

test("is disabled with nothing unread", () => {
  renderButton(0);
  expect(screen.getByRole("button")).toBeDisabled();
});

test("is disabled while saving", async () => {
  vi.mocked(markAllRead).mockReturnValue(new Promise(() => {}));
  await clickAndAnswer(true);
  expect(screen.getByRole("button", { name: "Marking…" })).toBeDisabled();
});

test("updates the list before the save finishes", async () => {
  vi.mocked(markAllRead).mockReturnValue(new Promise(() => {}));
  const onMarkAllRead = vi.fn();
  await clickAndAnswer(true, onMarkAllRead);
  expect(onMarkAllRead).toHaveBeenCalledOnce();
});

test("shows an error if the connection drops", async () => {
  vi.mocked(markAllRead).mockRejectedValue(new Error("offline"));
  await clickAndAnswer(true);
  expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't update");
});
