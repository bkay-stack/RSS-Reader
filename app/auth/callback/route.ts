import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/validation/safeNextPath";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get("code");
  const requestedNext = searchParams.get("next");

  let reason =
    searchParams.get("error_description") ?? "no code in the callback link";

  if (code) {
    const supabase = await createClient();

    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const forwardedHost = request.headers.get("x-forwarded-host");
      const forwardedProto =
        request.headers.get("x-forwarded-proto") ?? "https";

      const redirectOrigin = forwardedHost
        ? `${forwardedProto}://${forwardedHost}`
        : origin;

      // Respect an explicitly requested, safe destination.
      let next: string;

      if (requestedNext) {
        next = safeNextPath(requestedNext, "/dashboard");
      } else {
        // Otherwise, determine the destination from onboarding status.
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          return NextResponse.redirect(
            `${redirectOrigin}/auth/sign-in?error=session_failed`,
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
            `${redirectOrigin}/auth/sign-in?error=profile_lookup_failed`,
          );
        }

        next = preferences?.onboarding_completed_at
          ? "/dashboard"
          : "/onboarding/step-1";
      }

      return NextResponse.redirect(new URL(next, redirectOrigin));
    }

    reason = error.message;
  }

  console.error("Google or GitHub sign-in failed:", reason);

  // A guest picked a Google account whose login or email already belongs to
  // another user, so it can't be linked. The sign-in page offers to switch to
  // that account instead. (email_exists with access_denied is a different
  // problem: Google hasn't verified the email, so switching wouldn't help.)
  const errorCode = searchParams.get("error_code");
  const accountExists =
    errorCode === "identity_already_exists" ||
    (errorCode === "email_exists" &&
      searchParams.get("error") !== "access_denied");
  const error = accountExists ? "account_exists" : "callback_failed";

  return NextResponse.redirect(`${origin}/auth/sign-in?error=${error}`);
}
