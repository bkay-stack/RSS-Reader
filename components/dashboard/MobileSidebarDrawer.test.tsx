// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import MobileSidebarDrawer from "./MobileSidebarDrawer";

test("the phone menu links to search, Digest and Discover", async () => {
  // jsdom can't open a dialog, so do it by hand.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  render(<MobileSidebarDrawer data={{ totalUnread: 3, categories: [] }} />);
  expect(screen.queryByRole("link", { name: "Search" })).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Open navigation menu" }));
  for (const page of ["Search", "Digest", "Discover"]) {
    expect(screen.getByRole("link", { name: page })).toHaveAttribute(
      "href",
      `/dashboard/${page.toLowerCase()}`,
    );
  }
});
