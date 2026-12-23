import { NextRequest } from "next/server";
import { afterEach, expect, test, vi } from "vitest";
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

// A signed-in browser whose session has expired, so the check refreshes it.
function requestWithExpiredSession(path: string) {
  const session = {
    access_token: "old",
    refresh_token: "old",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: 1,
    user: { id: "user-1" },
  };
  const value = Buffer.from(JSON.stringify(session)).toString("base64url");

  return new NextRequest(`https://frontpage.test${path}`, {
    headers: {
      cookie: `sb-test-auth-token=base64-${value}; sb-test-auth-token-code-verifier=abc`,
    },
  });
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test.each([
  ["/auth/callback?code=1", false],
  ["/auth/confirm?code=1", false],
  ["/auth/sign-in", true],
])("expired session, %s refreshes it: %s", async (path, refreshes) => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://test.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
  vi.spyOn(console, "error").mockImplementation(() => {});
  const fetchMock = vi.fn(async () =>
    Response.json({ error_code: "refresh_token_not_found" }, { status: 400 }),
  );
  vi.stubGlobal("fetch", fetchMock);

  const request = requestWithExpiredSession(path);
  await updateSession(request);

  expect(fetchMock.mock.calls.length > 0).toBe(refreshes);
  // The code exchange can't work without this cookie.
  expect(Boolean(request.cookies.get("sb-test-auth-token-code-verifier")?.value))
    .toBe(!refreshes);
});
