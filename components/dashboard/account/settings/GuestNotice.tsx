import Link from "next/link";
import SettingsCard from "./SettingsCard";

// Guests have no email or password, so point them to sign-up.
type GuestNoticeProps = { text?: string };

export default function GuestNotice({
  text = "You're browsing as a guest, so there's no email or password yet. Create an account to add them and keep your feeds.",
}: GuestNoticeProps) {
  return (
    <SettingsCard>
      <p className="text-sm text-text-secondary">{text}</p>
      <Link
        href="/auth/sign-up"
        className="self-start rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover">
        Create account
      </Link>
    </SettingsCard>
  );
}
