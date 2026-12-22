"use client";

import { useState, useTransition } from "react";
import { requestPasswordReset } from "@/lib/supabase/auth.service";
import FormMessage from "./FormMessage";

// Emails the user a link to set a password without the old one.
export default function PasswordLinkButton({ email }: { email: string }) {
  const [isSending, startSending] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  function handleClick() {
    setError(null);
    setSent(false);

    startSending(async () => {
      const result = await requestPasswordReset(email);
      setError(result.error);
      setSent(!result.error);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <FormMessage
        error={error}
        success={
          sent ? `We sent a link to ${email}. Open it in this browser.` : null
        }
      />
      <button
        type="button"
        onClick={handleClick}
        disabled={isSending}
        className="self-start rounded-md border border-border px-4 py-2.5 text-sm font-semibold text-text-primary transition hover:bg-bg-secondary disabled:cursor-not-allowed disabled:opacity-50">
        {isSending ? "Sending..." : "Email me a link"}
      </button>
    </div>
  );
}
