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

  return NextResponse.redirect(`${origin}/auth/sign-in?error=callback_failed`);
}
