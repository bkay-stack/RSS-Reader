import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import {
  EMAIL_CHANGE_PATH,
  confirmEmailChange,
} from "@/lib/auth/emailChange";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/validation/safeNextPath";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const requestedNext = searchParams.get("next");

  const supabase = await createClient();

  // Email changes can need two links, so they get their own result page.
  if (requestedNext === EMAIL_CHANGE_PATH) {
    const status = await confirmEmailChange(supabase, searchParams);
    return NextResponse.redirect(
      `${origin}${EMAIL_CHANGE_PATH}?status=${status}`,
    );
  }

  let ok = false;
  let reason = "no code or token_hash in the link";

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;

    if (error) reason = error.message;
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });

    ok = !error;

    if (error) reason = error.message;
  }

  if (ok) {
    let next: string;

    // Preserve explicitly requested destinations, including password reset.
    if (requestedNext) {
      next = safeNextPath(requestedNext, "/dashboard");
    } else {
      // No destination supplied: determine it from onboarding status.
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        return NextResponse.redirect(
          `${origin}/auth/sign-in?error=session_failed`,
        );
      }

      const { data: preferences, error: preferencesError } = await supabase
        .from("user_preferences")
        .select("onboarding_completed_at")
        .eq("user_id", user.id)
        .maybeSingle();

      if (preferencesError) {
        console.error("Onboarding status lookup failed:", preferencesError);

        return NextResponse.redirect(
          `${origin}/auth/sign-in?error=profile_lookup_failed`,
        );
      }

      next = preferences?.onboarding_completed_at
        ? "/dashboard"
        : "/onboarding/step-1";
    }

    return NextResponse.redirect(new URL(next, origin));
  }

  console.error("email confirmation failed:", reason);

  return NextResponse.redirect(
    `${origin}/auth/sign-in?error=confirmation_failed`,
  );
}
