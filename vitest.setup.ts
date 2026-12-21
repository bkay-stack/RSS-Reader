import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

afterEach(() => {
  cleanup(); // remove the rendered component
  vi.resetAllMocks(); // forget fake values and call counts
});
