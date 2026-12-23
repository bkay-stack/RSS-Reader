// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { GuestProvider } from "@/components/shared/GuestProvider";
import DashboardSidebar from "./sidebar";

const DESIGN = "11111111-1111-4111-8111-111111111111";
const FRONTEND = "22222222-2222-4222-8222-222222222222";
const SIDEBAR_IO = "33333333-3333-4333-8333-333333333333";
const CSS_TRICKS = "44444444-4444-4444-8444-444444444444";

const address = vi.hoisted(() => ({ search: "" }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
  useSearchParams: () => new URLSearchParams(address.search),
}));

const data = {
  totalUnread: 3,
  savedCount: 0,
  starredCount: 0,
  categories: [
    {
      id: DESIGN,
      name: "Design",
      unread: 2,
      feeds: [{ id: SIDEBAR_IO, name: "Sidebar.io", unread: 2 }],
    },
    {
      id: FRONTEND,
      name: "Frontend",
      unread: 1,
      feeds: [{ id: CSS_TRICKS, name: "CSS-Tricks", unread: 1 }],
    },
  ],
};

beforeEach(() => {
  address.search = "";
});

test("categories are plain links, with their sources hidden on All Items", () => {
  render(<DashboardSidebar data={data} />);
  expect(screen.getByRole("link", { name: /^Design/ })).toHaveAttribute(
    "href",
    `/dashboard?category=${DESIGN}`,
  );
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /^Sidebar\.io/ })).not.toBeInTheDocument();
});

test.each([
  ["the category", `category=${DESIGN}`],
  ["one of its sources", `feed=${SIDEBAR_IO}`],
])("only the open category shows its sources when %s is selected", (_, search) => {
  address.search = search;
  render(<DashboardSidebar data={data} />);
  expect(screen.getByRole("link", { name: /^Sidebar\.io/ })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /^CSS-Tricks/ })).not.toBeInTheDocument();
});

test("guests don't get a Saved link", () => {
  const { rerender } = render(<DashboardSidebar data={data} />);
  expect(screen.getByRole("link", { name: /^Saved/ })).toBeInTheDocument();
  rerender(
    <GuestProvider isGuest>
      <DashboardSidebar data={data} />
    </GuestProvider>,
  );
  expect(screen.queryByRole("link", { name: /^Saved/ })).not.toBeInTheDocument();
});
