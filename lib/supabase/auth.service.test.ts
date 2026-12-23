import { beforeEach, expect, test, vi } from "vitest";
import { changeEmail, changePassword, signInWithGoogle } from "./auth.service";

const auth = vi.hoisted(() => ({
  getUser: vi.fn(),
  signInWithPassword: vi.fn(),
  updateUser: vi.fn(),
  linkIdentity: vi.fn(),
  signInWithOAuth: vi.fn(),
}));

vi.mock("@/lib/supabase/client", () => ({ createClient: () => ({ auth }) }));

const input = {
  currentPassword: "old",
  password: "Passw0rd!23",
  confirmPassword: "Passw0rd!23",
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal("window", { location: { origin: "http://localhost:3000" } });
  auth.getUser.mockResolvedValue({
    data: { user: { email: "ada@example.com" } },
  });
});

test("doesn't change the password when the current one is wrong", async () => {
  auth.signInWithPassword.mockResolvedValue({
    error: { code: "invalid_credentials", message: "Invalid login" },
  });

  const { error } = await changePassword(input);

  expect(error).toBe("Your current password isn't right.");
  expect(auth.updateUser).not.toHaveBeenCalled();
});

test("changes the password after checking the current one", async () => {
  auth.signInWithPassword.mockResolvedValue({ error: null });
  auth.updateUser.mockResolvedValue({ error: null });

  const { error } = await changePassword(input);

  expect(error).toBeNull();
  expect(auth.signInWithPassword).toHaveBeenCalledWith({
    email: "ada@example.com",
    password: "old",
    options: { captchaToken: undefined }, // the CAPTCHA is off
  });
  expect(auth.updateUser).toHaveBeenCalledWith({
    password: "Passw0rd!23",
    current_password: "old",
  });
});

test("sends email-change links back to the result page", async () => {
  auth.updateUser.mockResolvedValue({ error: null });

  await changeEmail("new@example.com");

  expect(auth.updateUser).toHaveBeenCalledWith(
    { email: "new@example.com" },
    {
      emailRedirectTo:
        "http://localhost:3000/auth/confirm?next=%2Fauth%2Femail-change",
    },
  );
});

test("links Google to a guest, so their data stays", async () => {
  auth.getUser.mockResolvedValue({ data: { user: { is_anonymous: true } } });
  auth.linkIdentity.mockResolvedValue({ error: null });

  await signInWithGoogle();

  expect(auth.linkIdentity).toHaveBeenCalledOnce();
  expect(auth.signInWithOAuth).not.toHaveBeenCalled();
});

test("signs a guest in to their existing account when they choose to", async () => {
  auth.getUser.mockResolvedValue({ data: { user: { is_anonymous: true } } });
  auth.signInWithOAuth.mockResolvedValue({ error: null });

  await signInWithGoogle({ leaveGuest: true });

  expect(auth.signInWithOAuth).toHaveBeenCalledOnce();
  expect(auth.linkIdentity).not.toHaveBeenCalled();
});
