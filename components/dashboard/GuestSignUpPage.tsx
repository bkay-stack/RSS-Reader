import EmptyState from "./EmptyState";

type GuestSignUpPageProps = { title: string; text: string };

// Shown to guests instead of a page that needs an account.
export default function GuestSignUpPage({ title, text }: GuestSignUpPageProps) {
  return (
    <section className="w-full">
      <h1 className="border-b border-border px-3 py-3 text-lg font-semibold text-text-primary sm:px-6 sm:py-4 sm:text-xl">
        {title}
      </h1>
      <EmptyState
        title="This needs an account"
        text={text}
        href="/auth/sign-up"
        linkLabel="Create account"
      />
    </section>
  );
}
