// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import type { Account } from "@/lib/account/getAccount";
import AccountMenu from "./AccountMenu";

vi.mock("@/lib/supabase/client", () => ({ createClient: vi.fn() }));

const member: Account = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  initials: "AL",
  photoUrl: null,
  isGuest: false,
};
const guest: Account = { ...member, name: "Guest", email: "", isGuest: true };

async function openMenu(account: Account) {
  render(<AccountMenu account={account} />);
  await userEvent.click(
    screen.getByRole("button", { name: "Open account menu" }),
  );
}

test("members get a link to their profile", async () => {
  await openMenu(member);

  expect(screen.getByRole("link", { name: "Profile" })).toHaveAttribute(
    "href",
    "/dashboard/profile",
  );
});

test("guests get sign-up instead of a profile, and can still log out", async () => {
  await openMenu(guest);

  expect(screen.queryByRole("link", { name: "Profile" })).toBeNull();
  expect(screen.getByRole("link", { name: "Create account" })).toHaveAttribute(
    "href",
    "/auth/sign-up",
  );
  expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
});
