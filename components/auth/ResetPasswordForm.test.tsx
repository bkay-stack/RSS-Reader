// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { requestPasswordReset } from "@/lib/supabase/auth.service";
import { resetPasswordSchema } from "@/lib/validation/auth.schema";
import ResetPasswordForm from "./ResetPasswordForm";

vi.mock("@/lib/supabase/auth.service", () => ({
  requestPasswordReset: vi.fn(),
}));

type ResetResult = Awaited<ReturnType<typeof requestPasswordReset>>;

function mockReset(error: string | null) {
  vi.mocked(requestPasswordReset).mockResolvedValue({
    data: { message: "Check your inbox" },
    error,
  } as unknown as ResetResult);
}

async function submit() {
  await userEvent.click(screen.getByRole("button", { name: "Send reset link" }));
}

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText("Email address"), "kevin@example.com");
  await submit();
}

beforeEach(() => {
  vi.resetAllMocks();
});

test("blocks an empty form", async () => {
  render(<ResetPasswordForm />);
  await submit();

  const result = resetPasswordSchema.safeParse({ email: "" });
  const message = result.error!.issues[0].message;

  expect(await screen.findByText(message)).toBeInTheDocument();
  expect(requestPasswordReset).not.toHaveBeenCalled();
});

test("shows success and clears the email", async () => {
  mockReset(null);
  render(<ResetPasswordForm />);
  await fillAndSubmit();

  expect(await screen.findByRole("status")).toHaveTextContent("Check your inbox");
  expect(requestPasswordReset).toHaveBeenCalledWith("kevin@example.com");
  expect(screen.getByLabelText("Email address")).toHaveValue("");
});

test("shows the server error", async () => {
  mockReset("Too many requests");
  render(<ResetPasswordForm />);
  await fillAndSubmit();

  expect(await screen.findByRole("alert")).toHaveTextContent("Too many requests");
});
