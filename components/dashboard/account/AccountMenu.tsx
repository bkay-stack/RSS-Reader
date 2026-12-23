"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { UserRound, UserRoundPlus, Settings, LogOut, ChevronDown } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Account } from "@/lib/account/getAccount";
import Avatar from "./Avatar";

export default function AccountMenu({ account }: { account: Account }) {
  // In the browser this returns the same client every time.
  const supabase = createClient();
  const containerRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState("");

  function toggleMenu() {
    setIsOpen((prev) => !prev);
  }

  function closeMenu() {
    setIsOpen(false);
    setError("");
  }

  // Close on outside click and on Escape (only while the menu is open)
  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        closeMenu();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeMenu();
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  async function handleLogout() {
    if (isSigningOut) return;

    setIsSigningOut(true);
    setError("");

    // "local" = sign out this browser only, not every device
    const { error: signOutError } = await supabase.auth.signOut({
      scope: "local",
    });

    if (signOutError) {
      setError("Couldn't log out. Please try again.");
      setIsSigningOut(false);
      return;
    }

    // Full page load on purpose: wipes every in-memory cache (React Query,
    // SWR, state) so nothing from the signed-out user is left behind.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- intentional full reload after logout
    window.location.assign("/");
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Account trigger */}
      <button
        type="button"
        onClick={toggleMenu}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="Open account menu"
        className="flex cursor-pointer items-center gap-2 rounded-lg p-2 transition-colors hover:bg-bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
        <Avatar
          photoUrl={account.photoUrl}
          fallback={<UserRound className="h-4 w-4 text-text-secondary" />}
          className="h-8 w-8"
        />

        <ChevronDown
          className={`h-4 w-4 text-text-secondary transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown card */}
      {isOpen && (
        <div className="pop-in absolute right-0 z-50 origin-top-right mt-2 w-56 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-surface p-2 shadow-lg">
          {/* Account information */}
          <div className="border-b border-border px-3 py-3">
            <p className="truncate text-sm font-medium text-text-primary">
              {account.name}
            </p>

            {account.email && (
              <p className="truncate text-xs text-text-secondary">
                {account.email}
              </p>
            )}
          </div>

          {/* Menu actions */}
          <div className="space-y-1 py-2">
            {/* Guests have no profile, so they get a way to sign up instead. */}
            <Link
              href={account.isGuest ? "/auth/sign-up" : "/dashboard/profile"}
              onClick={closeMenu}
              className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              {account.isGuest ? (
                <UserRoundPlus className="h-4 w-4" />
              ) : (
                <UserRound className="h-4 w-4" />
              )}
              {account.isGuest ? "Create account" : "Profile"}
            </Link>

            <Link
              href="/dashboard/settings"
              onClick={closeMenu}
              className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <Settings className="h-4 w-4" />
              Settings
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isSigningOut}
              className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-error transition-colors hover:bg-bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error disabled:cursor-not-allowed disabled:opacity-60">
              <LogOut className="h-4 w-4" />
              {isSigningOut ? "Logging out..." : "Log out"}
            </button>

            {error && (
              <p role="alert" className="px-3 pt-1 text-xs text-error">
                {error}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
