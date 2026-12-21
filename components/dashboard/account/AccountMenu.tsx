"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { UserRound, Settings, LogOut, ChevronDown } from "lucide-react";
import { createClient } from "@/lib/supabase/client"; // <- your browser client path

export default function AccountMenu() {
  const supabase = useMemo(() => createClient(), []);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState("");
  const [accountLabel, setAccountLabel] = useState("");

  function toggleMenu() {
    setIsOpen((prev) => !prev);
  }

  function closeMenu() {
    setIsOpen(false);
    setError("");
  }

  // Show the real email (or "Guest" for anonymous users) instead of a placeholder
  useEffect(() => {
    let cancelled = false;

    supabase.auth.getUser().then(({ data }) => {
      if (cancelled) return;

      const user = data.user;
      // Check "anonymous" first: their email may be an empty string
      setAccountLabel(user?.is_anonymous ? "Guest" : (user?.email ?? ""));
    });

    return () => {
      cancelled = true;
    };
  }, [supabase]);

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
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-bg-tertiary">
          <UserRound className="h-4 w-4 text-text-secondary" />
        </div>

        <ChevronDown
          className={`h-4 w-4 text-text-secondary transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown card */}
      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-border bg-surface p-2 shadow-lg">
          {/* Account information */}
          <div className="border-b border-border px-3 py-3">
            <p className="text-sm font-medium text-text-primary">My Account</p>

            {accountLabel && (
              <p className="truncate text-xs text-text-secondary">
                {accountLabel}
              </p>
            )}
          </div>

          {/* Menu actions */}
          <div className="space-y-1 py-2">
            <Link
              href="/dashboard/profile"
              onClick={closeMenu}
              className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <UserRound className="h-4 w-4" />
              Profile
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
