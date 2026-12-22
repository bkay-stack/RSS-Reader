// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import CategoryPicker from "./CategoryPicker";
import { applyOnboardingSelection } from "@/lib/onboarding/applySelection";

vi.mock("@/lib/onboarding/applySelection", () => ({
  applyOnboardingSelection: vi.fn(),
}));

function setup() {
  const onSaved = vi.fn();
  render(
    <CategoryPicker
      initialSelected={["Design", "Frontend"]}
      submitLabel="Save topics"
      onSaved={onSaved}
    />,
  );
  return onSaved;
}

test("starts with the user's topics and saves the change", async () => {
  vi.mocked(applyOnboardingSelection).mockResolvedValue({ failed: [] });
  const onSaved = setup();

  expect(screen.getByLabelText("Design")).toBeChecked();
  await userEvent.click(screen.getByLabelText("Design"));
  await userEvent.click(screen.getByRole("button", { name: "Save topics" }));

  expect(applyOnboardingSelection).toHaveBeenCalledWith(["Frontend"]);
  expect(onSaved).toHaveBeenCalledOnce();
});

test("stays on the page and says what failed", async () => {
  vi.mocked(applyOnboardingSelection).mockResolvedValue({ failed: ["Design"] });
  const onSaved = setup();
  await userEvent.click(screen.getByRole("button", { name: "Save topics" }));

  expect(await screen.findByRole("alert")).toHaveTextContent("Design");
  expect(onSaved).not.toHaveBeenCalled();
});

test("needs at least one topic", async () => {
  setup();
  await userEvent.click(screen.getByLabelText("Design"));
  await userEvent.click(screen.getByLabelText("Frontend"));
  expect(screen.getByRole("button", { name: "Save topics" })).toBeDisabled();
});
