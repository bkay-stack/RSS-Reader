// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { updatePassword } from "@/lib/supabase/auth.service";
import { updatePasswordSchema } from "@/lib/validation/auth.schema";
import UpdatePasswordForm from "./UpdatePasswordForm";

const router = vi.hoisted(() => ({ replace: vi.fn(), refresh: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/lib/supabase/auth.service", () => ({ updatePassword: vi.fn() }));

type UpdateResult = Awaited<ReturnType<typeof updatePassword>>;

function mockUpdate(error: string | null) {
  vi.mocked(updatePassword).mockResolvedValue({ error } as UpdateResult);
}

async function fillAndSubmit(password: string, confirm: string) {
  await userEvent.type(screen.getByLabelText("New password"), password);
  await userEvent.type(screen.getByLabelText("Confirm new password"), confirm);
  await userEvent.click(screen.getByRole("button", { name: "Save new password" }));
}

beforeEach(() => {
  vi.resetAllMocks();
});

test("blocks passwords that do not match", async () => {
  render(<UpdatePasswordForm />);
  await fillAndSubmit("Passw0rd!23", "Passw0rd!99");

  const result = updatePasswordSchema.safeParse({
    password: "Passw0rd!23",
    confirmPassword: "Passw0rd!99",
  });
  const message = result.error!.issues[0].message;

  expect(await screen.findByText(message)).toBeInTheDocument();
  expect(updatePassword).not.toHaveBeenCalled();
});

test("saves and goes to the dashboard", async () => {
  mockUpdate(null);
  render(<UpdatePasswordForm />);
  await fillAndSubmit("Passw0rd!23", "Passw0rd!23");

  expect(updatePassword).toHaveBeenCalledWith("Passw0rd!23");
  await vi.waitFor(() => expect(router.replace).toHaveBeenCalledWith("/dashboard"));
});

test("shows the server error", async () => {
  mockUpdate("Link expired");
  render(<UpdatePasswordForm />);
  await fillAndSubmit("Passw0rd!23", "Passw0rd!23");

  expect(await screen.findByRole("alert")).toHaveTextContent("Link expired");
  expect(router.replace).not.toHaveBeenCalled();
});

test("reveals both passwords", async () => {
  render(<UpdatePasswordForm />);
  await userEvent.click(screen.getByRole("button", { name: "Show password" }));

  expect(screen.getByLabelText("New password")).toHaveAttribute("type", "text");
  expect(screen.getByLabelText("Confirm new password")).toHaveAttribute("type", "text");
});
