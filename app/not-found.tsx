import type { Metadata } from "next";
import EmptyState from "@/components/dashboard/EmptyState";
import Nav from "@/components/shared/nav/page";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <Nav />
      <main>
        <EmptyState
          title="We can't find that page"
          text="The link may be old, or the address may have a typo."
          href="/"
          linkLabel="Go to the home page"
        />
      </main>
    </>
  );
}
