import { beforeEach, expect, test, vi } from "vitest";
import { GET } from "./route";

vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));

async function openCallback(query: string) {
  const response = await GET(
    new Request(`https://example.com/auth/callback?${query}`),
  );
  return response.headers.get("location");
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

test.each([
  "error=server_error&error_code=identity_already_exists",
  "error=invalid_request&error_code=email_exists",
])("tells a guest when their Google account is taken: %s", async (query) => {
  expect(await openCallback(`next=%2Fdashboard&${query}`)).toBe(
    "https://example.com/auth/sign-in?error=account_exists",
  );
});

test.each([
  "error=access_denied",
  "error=access_denied&error_code=email_exists",
])("shows the general message for any other failure: %s", async (query) => {
  expect(await openCallback(query)).toBe(
    "https://example.com/auth/sign-in?error=callback_failed",
  );
});
