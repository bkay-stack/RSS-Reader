import type { User } from "@supabase/supabase-js";
import { hasEmailSignIn } from "@/lib/account/hasEmailSignIn";
import ChangeEmailForm from "./ChangeEmailForm";
import GuestNotice from "./GuestNotice";
import SettingsCard from "./SettingsCard";

// Picks the right email screen for this kind of account.
export default function EmailSettings({ user }: { user: User }) {
  if (user.is_anonymous) return <GuestNotice />;

  return (
    <SettingsCard>
      <ChangeEmailForm
        currentEmail={user.email ?? ""}
        pendingEmail={user.new_email}
      />
      {!hasEmailSignIn(user) && (
        <p className="text-xs text-text-secondary">
          This changes your email in Frontpage only. You&apos;ll keep signing in
          with the same Google or GitHub account.
        </p>
      )}
    </SettingsCard>
  );
}
