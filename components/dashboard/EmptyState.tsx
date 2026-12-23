import Link from "next/link";

type EmptyStateProps = {
  title: string;
  text: string;
  href: string;
  linkLabel: string;
};

// Shown instead of a blank page: what's missing, and where to go next.
export default function EmptyState({
  title,
  text,
  href,
  linkLabel,
}: EmptyStateProps) {
  return (
    <div className="stagger-in flex flex-col items-center gap-3 px-6 py-16 text-center">
      <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
      <p className="max-w-sm text-sm text-text-secondary">{text}</p>
      <Link
        href={href}
        className="mt-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover">
        {linkLabel}
      </Link>
    </div>
  );
}
