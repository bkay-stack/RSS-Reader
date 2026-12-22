import Link from "next/link";
import type { Account } from "@/lib/account/getAccount";

// The user's initials, name and email.
export default function ProfileHeader({ account }: { account: Account }) {
  return (
    <section className="flex items-center gap-4 rounded-xl border border-border bg-surface p-5 shadow-sm">
      <div
        aria-hidden="true"
        className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-bg-tertiary text-xl font-semibold text-text-primary">
        {account.initials}
      </div>

      <div className="min-w-0">
        <h2 className="truncate text-lg font-semibold text-text-primary">
          {account.name}
        </h2>

        {account.isGuest ? (
          <p className="mt-1 text-xs text-text-secondary">
            You&apos;re browsing as a guest.{" "}
            <Link
              href="/auth/sign-up"
              className="font-medium text-accent hover:text-accent-hover">
              Create an account
            </Link>
          </p>
        ) : (
          <p className="mt-1 truncate text-xs text-text-secondary">
            {account.email}
          </p>
        )}
      </div>
    </section>
  );
}
