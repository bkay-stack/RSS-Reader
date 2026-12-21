// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import ViewButton from "./ViewButton";

function setup(isActive: boolean) {
  const onSelect = vi.fn();
  render(
    <ViewButton view="card" label="Card view" isActive={isActive} onSelect={onSelect}>
      icon
    </ViewButton>,
  );
  return { onSelect, button: screen.getByRole("button", { name: "Card view" }) };
}

test("sends its view when clicked", async () => {
  const { onSelect, button } = setup(false);
  await userEvent.click(button);
  expect(onSelect).toHaveBeenCalledWith("card");
});

test("tells screen readers it is active", () => {
  expect(setup(true).button).toHaveAttribute("aria-pressed", "true");
});
