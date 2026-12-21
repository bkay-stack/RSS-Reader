// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import MarkAllReadButton from "./MarkAllReadButton";
import { markAllRead } from "@/lib/feed/readState";

vi.mock("@/lib/feed/readState", () => ({ markAllRead: vi.fn() }));

async function clickAndAnswer(answer: boolean) {
  vi.spyOn(window, "confirm").mockReturnValue(answer);
  render(<MarkAllReadButton unreadCount={5} />);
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
  render(<MarkAllReadButton unreadCount={0} />);
  expect(screen.getByRole("button")).toBeDisabled();
});

test("is disabled while saving", async () => {
  vi.mocked(markAllRead).mockReturnValue(new Promise(() => {}));
  await clickAndAnswer(true);
  expect(screen.getByRole("button", { name: "Marking…" })).toBeDisabled();
});
