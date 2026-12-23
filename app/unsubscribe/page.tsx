import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/branding/logo";

export const metadata: Metadata = {
  title: "Unsubscribe",
  robots: { index: false },
};

type UnsubscribePageProps = {
  searchParams: Promise<{ token?: string; done?: string }>;
};

// Opened from the digest email. It asks first, because some email apps open every
// link by themselves to check it.
export default async function UnsubscribePage({
  searchParams,
}: UnsubscribePageProps) {
  const { token = "", done } = await searchParams;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-bg-primary px-6 text-center text-text-primary">
      <Logo />
      {done ? (
        <>
          <h1 className="text-xl font-semibold">You&apos;re unsubscribed</h1>
          <p className="max-w-sm text-sm text-text-secondary">
            You won&apos;t get the daily digest anymore. You can turn it on
            again in Settings.
          </p>
          <Link href="/dashboard" className="text-sm font-medium text-accent hover:underline">
            Go to your feed
          </Link>
        </>
      ) : (
        <>
          <h1 className="text-xl font-semibold">Stop the daily digest?</h1>
          <form method="post" action={`/api/unsubscribe?token=${encodeURIComponent(token)}`}>
            <button
              type="submit"
              className="cursor-pointer rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
              Unsubscribe
            </button>
          </form>
        </>
      )}
    </main>
  );
}
