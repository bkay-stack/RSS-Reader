// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { changePassword } from "@/lib/supabase/auth.service";
import ChangePasswordForm from "./ChangePasswordForm";

vi.mock("@/lib/supabase/auth.service", () => ({ changePassword: vi.fn() }));

function mockChange(error: string | null) {
  vi.mocked(changePassword).mockResolvedValue({
    data: error ? null : { message: "Password changed" },
    error,
  });
}

async function fillAndSubmit(current: string, next: string, confirm = next) {
  if (current) {
    await userEvent.type(screen.getByLabelText("Current password"), current);
  }
  await userEvent.type(screen.getByLabelText("New password"), next);
  await userEvent.type(screen.getByLabelText("Confirm new password"), confirm);
  await userEvent.click(screen.getByRole("button", { name: "Change password" }));
}

beforeEach(() => {
  vi.resetAllMocks();
});

test("needs the current password", async () => {
  render(<ChangePasswordForm />);
  await fillAndSubmit("", "Passw0rd!23");

  expect(
    await screen.findByText("Enter your current password"),
  ).toBeInTheDocument();
  expect(changePassword).not.toHaveBeenCalled();
});

test("blocks passwords that do not match", async () => {
  render(<ChangePasswordForm />);
  await fillAndSubmit("old", "Passw0rd!23", "Passw0rd!99");

  expect(await screen.findByText("Passwords don't match")).toBeInTheDocument();
  expect(changePassword).not.toHaveBeenCalled();
});

test("saves, says so and clears the form", async () => {
  mockChange(null);
  render(<ChangePasswordForm />);
  await fillAndSubmit("old", "Passw0rd!23");

  expect(await screen.findByRole("status")).toHaveTextContent(
    "Password changed",
  );
  expect(changePassword).toHaveBeenCalledWith({
    currentPassword: "old",
    password: "Passw0rd!23",
    confirmPassword: "Passw0rd!23",
  });
  expect(screen.getByLabelText("Current password")).toHaveValue("");
});

test("shows the server error and keeps the form", async () => {
  mockChange("Your current password isn't right.");
  render(<ChangePasswordForm />);
  await fillAndSubmit("wrong", "Passw0rd!23");

  expect(await screen.findByRole("alert")).toHaveTextContent("isn't right");
  expect(screen.getByLabelText("New password")).toHaveValue("Passw0rd!23");
});
