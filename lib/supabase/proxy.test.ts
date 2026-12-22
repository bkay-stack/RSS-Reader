import { NextRequest } from "next/server";
import { expect, test } from "vitest";
import { updateSession } from "./proxy";

async function redirectFor(path: string) {
  const response = await updateSession(
    new NextRequest(`https://frontpage.test${path}`),
  );
  return response.headers.get("location");
}

test.each([
  "/dashboard",
  "/dashboard/saved",
  "/onboarding/step-1",
  "/auth/update-password",
])("signed out, %s goes home", async (path) => {
  expect(await redirectFor(path)).toBe("https://frontpage.test/");
});

test.each(["/", "/auth/sign-in", "/privacy", "/no-such-page"])(
  "signed out, %s stays put",
  async (path) => {
    expect(await redirectFor(path)).toBeNull();
  },
);
