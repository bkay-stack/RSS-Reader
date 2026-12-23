import type { Account } from "@/lib/account/getAccount";
import Avatar from "../Avatar";
import PhotoButtons from "./PhotoButtons";

// The user's photo (or initials), name and email. Guests have no profile.
export default function ProfileHeader({ account }: { account: Account }) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 shadow-sm">
      <div className="flex items-center gap-4">
        <Avatar
          photoUrl={account.photoUrl}
          fallback={account.initials}
          className="h-16 w-16 text-xl font-semibold text-text-primary"
        />

        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold text-text-primary">
            {account.name}
          </h2>

          <p className="mt-1 truncate text-xs text-text-secondary">
            {account.email}
          </p>
        </div>
      </div>

      <PhotoButtons hasPhoto={account.photoUrl !== null} />
    </section>
  );
}
