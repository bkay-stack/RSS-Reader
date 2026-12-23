import type { Metadata } from "next";
import LegalPage, { LegalSection } from "@/components/legal/LegalPage";
import { legalDetails } from "@/components/legal/details";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  const { operator, contact } = legalDetails;

  return (
    <LegalPage
      title="Privacy Policy"
      intro={`Frontpage is run by ${operator}. This page explains what we store about you, why, and how to have it deleted.`}>
      <LegalSection title="What we store">
        <ul>
          <li>
            <strong>Your account:</strong> your name, email address and
            password. The password is stored scrambled, so we can&apos;t read
            it.
          </li>
          <li>
            <strong>Google or GitHub sign-in:</strong> the name, email address,
            profile picture link and account ID they send us. We never see your
            password for those services.
          </li>
          <li>
            <strong>Your profile photo, if you add one:</strong> a small copy
            of it, without hidden details such as where it was taken. Other
            users can&apos;t see it, and you can remove it on your profile at
            any time.
          </li>
          <li>
            <strong>Your reading:</strong> the topics and feeds you follow,
            which articles you read or saved and when, and when you last opened
            your feed.
          </li>
          <li>
            <strong>Technical records:</strong> the services that run Frontpage
            may log your IP address, browser type and the pages you request.
            Search words are part of the page address, so they can appear in
            these logs.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Why we use it">
        <p>
          We use this information to sign you in, show your feed, remember what
          you read and saved, and keep the service working and secure. We email
          you to confirm your address, reset your password or change your email,
          and to send the daily digest if you turn it on.
          We don&apos;t sell your information or show ads.
        </p>
      </LegalSection>

      <LegalSection title="Guest accounts">
        <p>
          Trying Frontpage as a guest creates an account without a name or
          email. We store the same reading information for it. If you sign out
          or clear your cookies, you can&apos;t get back into that account, but
          its information stays stored until we remove it.
        </p>
      </LegalSection>

      <LegalSection title="Cookies and browser storage">
        <p>
          We use cookies to sign you in, keep you signed in and remember your
          reading and sync choices. Your light or dark theme and text size are
          saved in your browser too. We don&apos;t use advertising or analytics
          cookies.
        </p>
      </LegalSection>

      <LegalSection title="Who else handles it">
        <ul>
          <li>
            <strong>Supabase</strong> runs our sign-in, database and photo
            storage. The database is in Ireland.
          </li>
          <li>
            <strong>Netlify</strong> hosts the website and may handle requests
            in other countries.
          </li>
          <li>
            <strong>Google and GitHub</strong> are involved only if you choose
            to sign in with them.
          </li>
          <li>
            <strong>Resend</strong> sends the daily digest, only if you turn it
            on. It gets your email address and the articles in that email.
          </li>
          {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
            <li>
              <strong>Cloudflare</strong> checks that you&apos;re human when
              you sign in, sign up or try the app as a guest. It gets your IP
              address and details about your browser.
            </li>
          )}
        </ul>
        <p>
          Our servers collect the articles, so publishers don&apos;t learn
          about you from your feed. When you open an article, you visit the
          publisher&apos;s own site, and its privacy policy applies.
        </p>
      </LegalSection>

      <LegalSection title="How long we keep it, and deletion">
        <p>
          We keep your information until your account is deleted. There
          isn&apos;t a delete button in the app yet. To have your account and
          its information deleted, or to ask for a copy or a correction, email{" "}
          {contact} from the address on your account.
        </p>
        <p>
          The law where you live may give you other rights too, such as
          complaining to a data protection authority.
        </p>
      </LegalSection>

      <LegalSection title="Changes and contact">
        <p>
          If this policy changes, we&apos;ll update this page and the date at
          the top. Questions? Email {contact}.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
