import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { LegalSection } from "@/components/legal/LegalPage";
import { legalDetails } from "@/components/legal/details";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  const { operator, contact, minimumAge } = legalDetails;

  return (
    <LegalPage
      title="Terms of Service"
      intro={`Frontpage is a free news reader run by ${operator}. These are the terms for using it, in plain words.`}>
      <LegalSection title="What Frontpage does">
        <p>
          Frontpage collects headlines and short summaries from public RSS and
          Atom feeds and shows them in one place. The full articles are on the
          publishers&apos; own sites.
        </p>
      </LegalSection>

      <LegalSection title="Your account">
        <ul>
          <li>You must be at least {minimumAge} to use Frontpage.</li>
          <li>Use an email address that belongs to you.</li>
          <li>Keep your password private.</li>
          <li>
            You can try Frontpage as a guest. If you sign out or clear your
            cookies before creating an account, you lose access to what you
            saved.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Being fair to others">
        <p>
          Please don&apos;t use Frontpage to break the law, get into other
          people&apos;s accounts or overload the service.
        </p>
      </LegalSection>

      <LegalSection title="Articles belong to their publishers">
        <p>
          We don&apos;t own the articles you see here. If you publish a feed
          and want it removed, email {contact}.
        </p>
      </LegalSection>

      <LegalSection title="What to expect">
        <p>
          We want Frontpage to work well, but we can&apos;t promise it will
          always be available or free of mistakes. Features may change, and
          saved information could be lost. Nothing here takes away the rights
          the law gives you.
        </p>
      </LegalSection>

      <LegalSection title="Ending your account">
        <p>
          You can stop using Frontpage at any time. The{" "}
          <Link href="/privacy" className="text-text-primary underline">
            Privacy Policy
          </Link>{" "}
          explains how to have your account deleted. We may close an account
          that is used in the ways listed under &quot;Being fair to
          others&quot;.
        </p>
      </LegalSection>

      <LegalSection title="Changes and contact">
        <p>
          If these terms change, we&apos;ll update this page and the date at
          the top. Questions? Email {contact}.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
