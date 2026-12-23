import Link from "next/link";
import type { EmailChangeStatus } from "@/lib/auth/emailChange";

const RESULTS: Record<EmailChangeStatus, { title: string; text: string }> = {
  done: {
    title: "Email address changed",
    text: "Use your new address the next time you sign in with email.",
  },
  "one-more": {
    title: "One more link to open",
    text: "That address is confirmed. Now open the link we sent to your other address to finish.",
  },
  failed: {
    title: "That link didn't work",
    text: "It may have expired or already been used. Check your email in Settings, and send a new link if it hasn't changed.",
  },
};

// Tells the user how their email change went.
export default function EmailChangeResult({
  status,
}: {
  status: EmailChangeStatus;
}) {
  const { title, text } = RESULTS[status];

  return (
    <div className="stagger-in flex w-full max-w-md flex-col items-center gap-4 text-center">
      <h1 className="text-xl font-semibold text-text-primary sm:text-2xl">
        {title}
      </h1>
      <p className="text-sm text-text-secondary">{text}</p>
      {status !== "one-more" && (
        <Link
          href="/dashboard/settings/email"
          className="rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover">
          Go to Settings
        </Link>
      )}
    </div>
  );
}
