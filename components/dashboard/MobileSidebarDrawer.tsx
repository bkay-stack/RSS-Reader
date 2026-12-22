"use client";

import { useRef, type MouseEvent } from "react";
import Link from "next/link";
import { Bookmark, Menu, X, FileText, CheckCircle2, Search } from "lucide-react";
import Logo from "@/components/branding/logo";
import { getCategoryDot } from "@/lib/getCategoryColor";
import { formatCount } from "@/lib/formatCount";
import { navLinks } from "./navLinks";
import type { SidebarData } from "./getSidebarData";

const linkClass =
  "flex items-center justify-between px-3 py-2 rounded text-sm text-text-secondary hover:bg-accent-subtle";

// "All Items" already opens the feed, so the menu lists the other pages.
const otherPages = navLinks.filter(({ href }) => href !== "/dashboard");

export default function MobileSidebarDrawer({ data }: { data: SidebarData }) {
  // A <dialog> closes on Escape and keeps the keyboard inside while it's open.
  const dialogRef = useRef<HTMLDialogElement>(null);

  function openMenu() {
    dialogRef.current?.showModal();
  }

  function closeMenu() {
    dialogRef.current?.close();
  }

  // The dark area around the menu counts as the dialog itself.
  function handleDialogClick(e: MouseEvent) {
    if (e.target === e.currentTarget) closeMenu();
  }

  return (
    <>
      {/* Trigger — only visible below md: */}
      <button
        type="button"
        onClick={openMenu}
        className="md:hidden p-2 rounded hover:bg-accent-subtle"
        aria-haspopup="dialog"
        aria-label="Open navigation menu">
        <Menu size={20} />
      </button>

      <dialog
        ref={dialogRef}
        onClick={handleDialogClick}
        aria-label="Navigation menu"
        className="m-0 h-dvh max-h-none w-64 max-w-[85vw] -translate-x-full flex-col border-r border-border bg-bg-secondary text-text-primary transition-all transition-discrete backdrop:bg-black/40 open:flex open:translate-x-0 starting:open:-translate-x-full motion-reduce:transition-none">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <Logo />
          <button
            type="button"
            onClick={closeMenu}
            aria-label="Close menu"
            className="-mr-2 p-2 rounded hover:bg-accent-subtle">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 min-h-0 overflow-y-auto p-4">
          <ul className="flex flex-col gap-1">
            <li>
              <Link
                href="/dashboard"
                onClick={closeMenu}
                className={linkClass}>
                <span className="flex items-center gap-2">
                  <FileText size={16} />
                  All Items
                </span>
                <span className="text-xs text-text-tertiary">
                  {formatCount(data.totalUnread)}
                </span>
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard/saved"
                onClick={closeMenu}
                className={linkClass}>
                <span className="flex items-center gap-2">
                  <Bookmark size={16} />
                  Saved
                </span>
                <span className="text-xs text-text-tertiary">
                  {formatCount(data.savedCount)}
                </span>
              </Link>
            </li>
            <li>
              {/* The search page has its own search box on phones. */}
              <Link
                href="/dashboard/search"
                onClick={closeMenu}
                className={linkClass}>
                <span className="flex items-center gap-2">
                  <Search size={16} />
                  Search
                </span>
              </Link>
            </li>
            {otherPages.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link href={href} onClick={closeMenu} className={linkClass}>
                  <span className="flex items-center gap-2">
                    <Icon size={16} />
                    {label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <p className="px-3 mt-6 mb-2 text-xs font-medium uppercase tracking-wide text-text-tertiary">
            Categories
          </p>
          <ul className="flex flex-col gap-1">
            {data.categories.map(({ id, name, unread }) => (
              <li key={id}>
                <Link
                  href={`/dashboard?category=${id}`}
                  onClick={closeMenu}
                  className={linkClass}>
                  <span className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${getCategoryDot(name)}`}
                    />
                    {name}
                  </span>
                  <span className="text-xs text-text-tertiary">{formatCount(unread)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 px-4 py-3 border-t border-border text-xs text-text-secondary font-bold">
          <CheckCircle2 size={14} className="text-success" />
          All feeds healthy
        </div>
      </dialog>
    </>
  );
}
