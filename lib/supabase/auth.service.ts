import { createClient } from "@/lib/supabase/client";

import { CaptchaError, getCaptchaToken } from "@/lib/auth/captcha";
import { EMAIL_CHANGE_PATH } from "@/lib/auth/emailChange";
import type {
  TSignUpSchema,
  TSignInSchema,
  TChangePasswordSchema,
} from "@/lib/validation/auth.schema";

//  Types
type AuthResult<T> = {
  data: T | null;
  error: string | null;
};

// What to show when a request throws.
const getMessage = (error: unknown) =>
  error instanceof CaptchaError
    ? error.message
    : "Something went wrong. Please try again.";

//  Sign Up
export const signUpWithEmail = async (
  input: TSignUpSchema,
): Promise<AuthResult<{ message: string }>> => {
  try {
    const supabase = createClient();

    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        captchaToken: await getCaptchaToken(),
        data: {
          full_name: input.name,
        },
        emailRedirectTo: `${window.location.origin}/auth/confirm`,
      },
    });

    if (error) return { data: null, error: error.message };

    // User exists but is unconfirmed — Supabase returns a fake
    // success. Detect it by checking if identities array is empty.
    if (data.user && data.user.identities?.length === 0) {
      return {
        data: null,
        error: "An account with this email already exists.",
      };
    }

    return {
      data: { message: "Check your email to confirm your account." },
      error: null,
    };
  } catch (error) {
    return { data: null, error: getMessage(error) };
  }
};

//  Sign In
export const signInWithEmail = async (
  input: TSignInSchema,
): Promise<AuthResult<{ message: string }>> => {
  try {
    const supabase = createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email: input.email,
      password: input.password,
      options: { captchaToken: await getCaptchaToken() },
    });

    if (error) return { data: null, error: error.message };

    return { data: { message: "Signed in successfully." }, error: null };
  } catch (error) {
    return { data: null, error: getMessage(error) };
  }
};

//  Google OAuth
export const signInWithGoogle = async ({
  leaveGuest = false,
}: { leaveGuest?: boolean } = {}): Promise<AuthResult<null>> => {
  try {
    const supabase = createClient();

    // A guest must LINK Google to their existing user (same ID, data stays).
    // Normal sign-in would create a different user and orphan their feeds.
    // leaveGuest skips that, for a Google account that already has its own user.
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const shouldLink = user?.is_anonymous === true && !leaveGuest;

    const options = {
      redirectTo: shouldLink
        ? `${window.location.origin}/auth/callback?next=${encodeURIComponent("/dashboard")}`
        : `${window.location.origin}/auth/callback`,
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
    };

    const { error } = shouldLink
      ? await supabase.auth.linkIdentity({ provider: "google", options })
      : await supabase.auth.signInWithOAuth({ provider: "google", options });

    if (error) return { data: null, error: error.message };

    return { data: null, error: null };
  } catch {
    return { data: null, error: "Something went wrong. Please try again." };
  }
};
//  GitHub OAuth
export const signInWithGithub = async (): Promise<AuthResult<null>> => {
  try {
    const supabase = createClient();

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "github",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) return { data: null, error: error.message };

    return { data: null, error: null };
  } catch {
    return { data: null, error: "Something went wrong. Please try again." };
  }
};

//  Sign Out
export const signOut = async (): Promise<AuthResult<null>> => {
  try {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) return { data: null, error: error.message };

    return { data: null, error: null };
  } catch {
    return { data: null, error: "Something went wrong. Please try again." };
  }
};

//  Password Reset (emails a link to /auth/update-password)
export const requestPasswordReset = async (
  email: string,
): Promise<AuthResult<{ message: string }>> => {
  try {
    const supabase = createClient();
    const next = encodeURIComponent("/auth/update-password");

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      captchaToken: await getCaptchaToken(),
      redirectTo: `${window.location.origin}/auth/confirm?next=${next}`,
    });

    if (error) return { data: null, error: error.message };

    // Same message either way, so no one can check which emails have accounts.
    return {
      data: {
        message: "If that email has an account, a reset link is on its way.",
      },
      error: null,
    };
  } catch (error) {
    return { data: null, error: getMessage(error) };
  }
};

//  Update Password (needs the session from the reset link)
export const updatePassword = async (
  password: string,
): Promise<AuthResult<null>> => {
  try {
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });

    if (error) return { data: null, error: error.message };

    return { data: null, error: null };
  } catch {
    return { data: null, error: "Something went wrong. Please try again." };
  }
};

//  Change Password (from Settings, checks the current password first)
export const changePassword = async ({
  currentPassword,
  password,
}: TChangePasswordSchema): Promise<AuthResult<{ message: string }>> => {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.email) {
      return { data: null, error: "Please sign in again and retry." };
    }

    // Signing in again proves it's really them.
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
      options: { captchaToken: await getCaptchaToken() },
    });

    if (signInError) {
      return {
        data: null,
        error:
          signInError.code === "invalid_credentials"
            ? "Your current password isn't right."
            : signInError.message,
      };
    }

    // Supabase checks current_password too, if that setting is on.
    const { error } = await supabase.auth.updateUser({
      password,
      current_password: currentPassword,
    });

    if (error) return { data: null, error: error.message };

    return {
      data: {
        message: "Password changed. Your other devices have been signed out.",
      },
      error: null,
    };
  } catch (error) {
    return { data: null, error: getMessage(error) };
  }
};

//  Change Email (nothing changes until the emailed links are opened)
export const changeEmail = async (
  email: string,
): Promise<AuthResult<{ message: string }>> => {
  try {
    const supabase = createClient();
    const next = encodeURIComponent(EMAIL_CHANGE_PATH);

    const { error } = await supabase.auth.updateUser(
      { email },
      {
        emailRedirectTo: `${window.location.origin}/auth/confirm?next=${next}`,
      },
    );

    if (error) return { data: null, error: error.message };

    return {
      data: {
        message: `Check ${email} for a confirmation link. If your current address gets one too, open both. Your email changes after that.`,
      },
      error: null,
    };
  } catch {
    return { data: null, error: "Something went wrong. Please try again." };
  }
};

//  Guest (anonymous user, no email or password)
export const signInAsGuest = async (): Promise<AuthResult<null>> => {
  try {
    const supabase = createClient();

    // Already signed in (guest or real)? Keep that session.
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) return { data: null, error: null };

    const { error } = await supabase.auth.signInAnonymously({
      options: { captchaToken: await getCaptchaToken() },
    });
    if (error) return { data: null, error: error.message };

    return { data: null, error: null };
  } catch (error) {
    return { data: null, error: getMessage(error) };
  }
};

//  Guest → real account from the sign-up form. Same user, so data stays.
export const upgradeGuestToAccount = async (
  input: TSignUpSchema,
): Promise<AuthResult<{ message: string }>> => {
  try {
    const supabase = createClient();

    const { error } = await supabase.auth.updateUser(
      {
        email: input.email,
        password: input.password,
        data: { full_name: input.name },
      },
      {
        emailRedirectTo: `${window.location.origin}/auth/confirm?next=${encodeURIComponent("/dashboard")}`,
      },
    );
    if (error) return { data: null, error: error.message };

    return {
      data: { message: "Check your email to confirm your account." },
      error: null,
    };
  } catch {
    return { data: null, error: "Something went wrong. Please try again." };
  }
};

//  Sign-up form entry point: guests upgrade, everyone else signs up.
export const registerAccount = async (
  input: TSignUpSchema,
): Promise<AuthResult<{ message: string }>> => {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user?.is_anonymous
    ? upgradeGuestToAccount(input)
    : signUpWithEmail(input);
};
