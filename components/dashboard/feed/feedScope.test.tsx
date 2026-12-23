import { expect, test } from "vitest";
import { readScope, scopeHref } from "./feedScope";

const id = "3f0f7c3e-6d0f-4c8b-9d53-0c4a5b7f1c11";

test("reads a topic or a source from the address", () => {
  expect(readScope({ category: id })).toEqual({ categoryId: id });
  expect(readScope({ feed: id })).toEqual({ feedId: id });
  expect(scopeHref({ feedId: id })).toBe(`/dashboard?feed=${id}`);
});

test.each([{}, { feed: "nope" }, { category: ["a", "b"] }])(
  "shows everything for %j",
  (params) => {
    expect(readScope(params)).toEqual({});
  },
);
