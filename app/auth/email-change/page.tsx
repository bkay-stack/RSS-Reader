import type { Metadata } from "next";
import EmailChangeResult from "@/components/auth/EmailChangeResult";
import Nav from "@/components/shared/nav/page";

export const metadata: Metadata = { title: "Email change" };

// Public: the link may open in a browser that isn't signed in.
export default async function EmailChangePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1 flex flex-col items-center px-4 sm:px-6 py-10 bg-bg-secondary">
        <EmailChangeResult
          status={status === "done" || status === "one-more" ? status : "failed"}
        />
      </main>
    </div>
  );
}
