import Link from "next/link";

const linkClass = "underline hover:text-text-primary";

const Footer = () => {
  return (
    <footer className="border-t border-border py-6 px-6 text-center">
      <p className="text-xs text-text-secondary">
        © {new Date().getFullYear()} Frontpage ·{" "}
        <Link href="/privacy" className={linkClass}>
          Privacy
        </Link>{" "}
        ·{" "}
        <Link href="/terms" className={linkClass}>
          Terms
        </Link>
      </p>
    </footer>
  );
};

export default Footer;
