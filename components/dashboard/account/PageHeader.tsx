import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type PageHeaderProps = {
  title: string;
  description: string;
  backHref: string;
  backLabel: string;
};

// Title row with a back arrow, for account pages.
export default function PageHeader({
  title,
  description,
  backHref,
  backLabel,
}: PageHeaderProps) {
  return (
    <header className="flex items-center gap-3">
      <Link
        href={backHref}
        aria-label={backLabel}
        className="rounded-lg p-2 text-text-secondary transition-colors duration-200 hover:bg-bg-tertiary">
        <ArrowLeft className="h-5 w-5" />
      </Link>

      <div>
        <h1 className="text-xl font-semibold text-text-primary">{title}</h1>
        <p className="text-sm text-text-secondary">{description}</p>
      </div>
    </header>
  );
}
