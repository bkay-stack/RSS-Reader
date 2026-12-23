import Logo from "@/components/branding/logo";
import MobileSidebarDrawer from "./MobileSidebarDrawer";
import Link from "next/link";
import { Suspense } from "react";
import type { SidebarData } from "./getSidebarData";
import SearchInput from "./SearchInput";
import { navLinks } from "./navLinks";
import StarredLink from "./starred/StarredLink";
import AccountMenu from "./account/AccountMenu";
import type { Account } from "@/lib/account/getAccount";

type DashboardNavbarProps = { sidebar: SidebarData; account: Account };

export default function DashboardNavbar({
  sidebar,
  account,
}: DashboardNavbarProps) {
  return (
    // With little room (large text), the spacing shrinks and the logo drops its name.
    <nav className="@container w-full h-14 border-b border-border bg-surface sticky top-0 z-50">
      <div className="flex h-full items-center justify-between px-2 @xs:px-4 sm:px-6">
        <div className="flex items-center gap-2 @sm:gap-8">
          <MobileSidebarDrawer data={sidebar} />
          <Logo />

          <ul className="hidden sm:flex items-center gap-6">
            {navLinks.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="text-sm text-text-secondary hover:text-text-primary transition-colors">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex items-center gap-5">
          {/* Search bar */}
          <Suspense
            fallback={
              <div className="hidden md:block h-8 w-56 rounded border border-border" />
            }>
            <SearchInput className="hidden md:flex" />
          </Suspense>

          <div className="flex items-center gap-1 sm:gap-2">
            {!account.isGuest && <StarredLink count={sidebar.starredCount} />}
            <AccountMenu account={account} />
          </div>
        </div>
      </div>
    </nav>
  );
}
