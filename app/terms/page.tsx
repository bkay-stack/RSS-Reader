import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { LegalSection } from "@/components/legal/LegalPage";
import { legalDetails } from "@/components/legal/details";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  const { operator, contact, minimumAge, law } = legalDetails;

  return (
    <LegalPage
      title="Terms of Service"
      intro={`These terms are between you and ${operator}, who runs Frontpage. By using Frontpage, you agree to them.`}>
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
          <li>
            Keep your password private. You are responsible for what happens in
            your account.
          </li>
          <li>
            You can try Frontpage as a guest. If you sign out or clear your
            cookies before creating an account, you lose access to what you
            saved.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Fair use">
        <p>Please don&apos;t:</p>
        <ul>
          <li>break the law with Frontpage, or use it to harm others</li>
          <li>try to get into accounts or information that aren&apos;t yours</li>
          <li>
            overload the service, or create accounts or collect content with
            automated tools
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Articles belong to their publishers">
        <p>
          We don&apos;t own or check the articles, and showing one
          doesn&apos;t mean we agree with it. If you publish a feed and want it
          removed, email {contact}.
        </p>
      </LegalSection>

      <LegalSection title="No guarantees">
        <p>
          Frontpage is provided as it is. It may have errors, be unavailable or
          lose information, and features may change or end. As far as the law
          allows, we aren&apos;t responsible for losses that come from using
          it. Nothing here limits rights the law doesn&apos;t let us limit.
        </p>
      </LegalSection>

      <LegalSection title="Ending your account">
        <p>
          You can stop using Frontpage at any time. The{" "}
          <Link href="/privacy" className="text-text-primary underline">
            Privacy Policy
          </Link>{" "}
          explains how to have your account deleted. We may close accounts that
          break these terms.
        </p>
      </LegalSection>

      <LegalSection title="Law, changes and contact">
        <p>
          The laws of {law} apply to these terms. If the terms change,
          we&apos;ll update this page and the date at the top. Questions? Email{" "}
          {contact}.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
