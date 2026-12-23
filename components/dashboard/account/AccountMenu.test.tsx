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

const menuLinks = () =>
  screen
    .getAllByRole("link")
    .map((link) => [link.textContent, link.getAttribute("href")]);

test("members get their profile, settings and log out", async () => {
  await openMenu(member);

  expect(menuLinks()).toEqual([
    ["Profile", "/dashboard/profile"],
    ["Settings", "/dashboard/settings"],
  ]);
  expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
});

test("guests only get ways into an account", async () => {
  await openMenu(guest);

  expect(menuLinks()).toEqual([
    ["Create account", "/auth/sign-up"],
    ["Sign in", "/auth/sign-in"],
  ]);
  expect(screen.queryByRole("button", { name: "Log out" })).toBeNull();
});
