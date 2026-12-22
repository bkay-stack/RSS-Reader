import type { User } from "@supabase/supabase-js";
import { hasEmailSignIn } from "@/lib/account/hasEmailSignIn";
import ChangePasswordForm from "./ChangePasswordForm";
import GuestNotice from "./GuestNotice";
import PasswordLinkButton from "./PasswordLinkButton";
import SettingsCard from "./SettingsCard";

// Picks the right password screen for this kind of account.
export default function PasswordSettings({ user }: { user: User }) {
  if (user.is_anonymous) return <GuestNotice />;

  const email = user.email ?? "";

  if (!hasEmailSignIn(user)) {
    return (
      <SettingsCard>
        <p className="text-sm text-text-secondary">
          You sign in with Google or GitHub, so you may not have a password
          here. Want one too? We&apos;ll email you a link to set it.
        </p>
        <PasswordLinkButton email={email} />
      </SettingsCard>
    );
  }

  return (
    <>
      <SettingsCard>
        <ChangePasswordForm />
      </SettingsCard>
      <SettingsCard>
        <p className="text-sm text-text-secondary">
          Forgot your password, or never set one? We&apos;ll email you a link to
          choose a new one.
        </p>
        <PasswordLinkButton email={email} />
      </SettingsCard>
    </>
  );
}
