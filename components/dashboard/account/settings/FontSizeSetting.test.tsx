// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import {
  TEXT_SIZE_KEY,
  TEXT_SIZE_VARIABLE,
  textSizeScript,
} from "@/lib/textSize";
import SavedTextSize from "@/components/shared/SavedTextSize";
import FontSizeSetting from "./FontSizeSetting";

const pageSize = () =>
  document.documentElement.style.getPropertyValue(TEXT_SIZE_VARIABLE);

// What the script in app/layout.tsx does when a page loads.
const loadPage = () => new Function(textSizeScript)();

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("style");
});

test("starts at the default size", () => {
  render(<FontSizeSetting />);
  expect(screen.getByRole("slider", { name: "Font size" })).toHaveValue("13");
  expect(screen.getByText("13px (default)")).toBeInTheDocument();
});

test("resizes the page and saves the choice", () => {
  render(<FontSizeSetting />);
  fireEvent.change(screen.getByRole("slider"), { target: { value: "18" } });

  expect(screen.getByText("18px")).toBeInTheDocument();
  expect(pageSize()).toBe("18");
  expect(localStorage.getItem(TEXT_SIZE_KEY)).toBe("18");
});

test("uses the saved size after a reload", () => {
  localStorage.setItem(TEXT_SIZE_KEY, "17");
  loadPage();
  render(<FontSizeSetting />);

  expect(pageSize()).toBe("17");
  expect(screen.getByRole("slider")).toHaveValue("17");
});

test.each(["", "huge", "0", "500"])("ignores a broken saved size: %j", (saved) => {
  localStorage.setItem(TEXT_SIZE_KEY, saved);
  loadPage();
  expect(pageSize()).toBe("");
});

// Scripts don't run when React builds the page, so this only passes with the effect.
test("restores the saved size when React rebuilds the page", () => {
  localStorage.setItem(TEXT_SIZE_KEY, "18");
  render(<SavedTextSize />);
  expect(pageSize()).toBe("18");
});

test("still resizes when the browser blocks saving", () => {
  const setItem = vi
    .spyOn(Storage.prototype, "setItem")
    .mockImplementation(() => {
      throw new Error("blocked");
    });

  render(<FontSizeSetting />);
  fireEvent.change(screen.getByRole("slider"), { target: { value: "16" } });
  setItem.mockRestore();

  expect(screen.getByRole("slider")).toHaveValue("16");
  expect(pageSize()).toBe("16");
});
