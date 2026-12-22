// @vitest-environment jsdom
import type { User } from "@supabase/supabase-js";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { requestPasswordReset } from "@/lib/supabase/auth.service";
import PasswordSettings from "./PasswordSettings";

vi.mock("@/lib/supabase/auth.service", () => ({
  changePassword: vi.fn(),
  requestPasswordReset: vi.fn(),
}));

function makeUser(provider: string, fields: Partial<User> = {}) {
  return {
    email: "ada@example.com",
    identities: [{ provider }],
    ...fields,
  } as User;
}

beforeEach(() => {
  vi.resetAllMocks();
});

test("sends guests to sign-up", () => {
  render(<PasswordSettings user={makeUser("", { is_anonymous: true })} />);

  expect(screen.getByRole("link", { name: "Create account" })).toHaveAttribute(
    "href",
    "/auth/sign-up",
  );
  expect(screen.queryByLabelText("New password")).not.toBeInTheDocument();
});

test("shows the form to people with an email sign-in", () => {
  render(<PasswordSettings user={makeUser("email")} />);
  expect(screen.getByLabelText("Current password")).toBeInTheDocument();
});

test("emails Google users a link instead of asking for a password", async () => {
  vi.mocked(requestPasswordReset).mockResolvedValue({
    data: { message: "" },
    error: null,
  });
  render(<PasswordSettings user={makeUser("google")} />);
  expect(screen.queryByLabelText("Current password")).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Email me a link" }));

  expect(requestPasswordReset).toHaveBeenCalledWith("ada@example.com");
  expect(await screen.findByRole("status")).toHaveTextContent(
    "ada@example.com",
  );
});
