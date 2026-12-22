// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { changeEmail } from "@/lib/supabase/auth.service";
import ChangeEmailForm from "./ChangeEmailForm";

vi.mock("@/lib/supabase/auth.service", () => ({ changeEmail: vi.fn() }));

function mockChange(error: string | null) {
  vi.mocked(changeEmail).mockResolvedValue({
    data: error ? null : { message: "Check your inbox" },
    error,
  });
}

async function fillAndSubmit(email: string) {
  await userEvent.type(screen.getByLabelText("New email address"), email);
  await userEvent.click(
    screen.getByRole("button", { name: "Send confirmation link" }),
  );
}

beforeEach(() => {
  vi.resetAllMocks();
});

test("blocks a bad address and the current one", async () => {
  render(<ChangeEmailForm currentEmail="ada@example.com" />);

  await fillAndSubmit("nope");
  expect(
    await screen.findByText("Please enter a valid email address"),
  ).toBeInTheDocument();

  await userEvent.clear(screen.getByLabelText("New email address"));
  await fillAndSubmit("Ada@Example.com");
  expect(
    await screen.findByText("That's already your email address"),
  ).toBeInTheDocument();

  expect(changeEmail).not.toHaveBeenCalled();
});

test("sends the link and replaces the waiting note", async () => {
  mockChange(null);
  render(
    <ChangeEmailForm
      currentEmail="ada@example.com"
      pendingEmail="old-try@example.com"
    />,
  );
  expect(screen.getByText("old-try@example.com")).toBeInTheDocument();

  await fillAndSubmit("new@example.com");

  expect(await screen.findByRole("status")).toHaveTextContent(
    "Check your inbox",
  );
  expect(changeEmail).toHaveBeenCalledWith("new@example.com");
  expect(screen.queryByText("old-try@example.com")).not.toBeInTheDocument();
});

test("shows the server error", async () => {
  mockChange("Already registered");
  render(<ChangeEmailForm currentEmail="ada@example.com" />);
  await fillAndSubmit("new@example.com");

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Already registered",
  );
});
