import { expect, test } from "vitest";
import { safeNextPath } from "./safeNextPath";

test.each(["/dashboard", "/dashboard?category=1#top", "/auth/update-password"])(
  "keeps %s",
  (next) => {
    expect(safeNextPath(next, "/home")).toBe(next);
  },
);

test.each([
  null,
  "",
  "dashboard",
  "@evil.example",
  "https://evil.example",
  "//evil.example",
  "/\\evil.example",
  "/\t/evil.example",
  "/\n/evil.example",
  "/\r\\evil.example",
  "//[",
])("refuses %j", (next) => {
  expect(safeNextPath(next, "/home")).toBe("/home");
});
