import { beforeEach, expect, test, vi } from "vitest";
import { confirmEmailChange } from "./emailChange";

type Supabase = Parameters<typeof confirmEmailChange>[0];

const auth = { exchangeCodeForSession: vi.fn(), verifyOtp: vi.fn() };
const supabase = { auth } as unknown as Supabase;

const confirm = (query: string) =>
  confirmEmailChange(supabase, new URLSearchParams(query));

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

test("asks for the other link after the first one", async () => {
  expect(await confirm("message=Confirmation+link+accepted")).toBe("one-more");
});

test("is done once Supabase sends a code", async () => {
  auth.exchangeCodeForSession.mockResolvedValue({ error: null });
  expect(await confirm("code=abc")).toBe("done");
  expect(auth.exchangeCodeForSession).toHaveBeenCalledWith("abc");
});

test("is still done when the link opens in another browser", async () => {
  auth.exchangeCodeForSession.mockResolvedValue({
    error: { message: "code verifier missing" },
  });
  expect(await confirm("code=abc")).toBe("done");
});

test("handles token links: first, second and expired", async () => {
  const link = "token_hash=abc&type=email_change";

  auth.verifyOtp.mockResolvedValueOnce({ data: { session: null }, error: null });
  expect(await confirm(link)).toBe("one-more");

  auth.verifyOtp.mockResolvedValueOnce({ data: { session: {} }, error: null });
  expect(await confirm(link)).toBe("done");

  auth.verifyOtp.mockResolvedValueOnce({
    data: { session: null },
    error: { message: "expired" },
  });
  expect(await confirm(link)).toBe("failed");
});

test("fails on an expired or empty link", async () => {
  expect(await confirm("error_code=otp_expired")).toBe("failed");
  expect(await confirm("")).toBe("failed");
});
