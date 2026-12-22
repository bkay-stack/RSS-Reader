"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, FileText, CheckCircle2 } from "lucide-react";
import { getCategoryDot } from "@/lib/getCategoryColor";
import SourceIcon from "@/components/dashboard/SourceIcon";
import { formatCount } from "@/lib/formatCount";
import type { SidebarData } from "./getSidebarData";

const linkClass =
  "flex items-center justify-between px-3 py-2 rounded text-xs lg:text-sm transition-colors";
const idleClass = "text-text-secondary hover:text-text-primary hover:bg-accent-subtle";
const activeClass = "bg-accent-subtle text-accent";

export default function DashboardSidebar({ data }: { data: SidebarData }) {
  // The link to the current page is highlighted.
  const pathname = usePathname();
  const topLinks = [
    {
      href: "/dashboard",
      label: "All Items",
      icon: FileText,
      count: data.totalUnread,
      countLabel: "unread",
    },
    {
      href: "/dashboard/saved",
      label: "Saved",
      icon: Bookmark,
      count: data.savedCount,
      countLabel: "saved",
    },
  ];

  // Categories showing their feeds.
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());

  // Click a category to show or hide its feeds.
  function toggleCategory(id: string) {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  return (
    <aside className="hidden md:flex flex-col h-full w-16 lg:w-sidebar border-r border-border bg-bg-secondary transition-all">
      <nav className="flex-1 min-h-0 overflow-y-auto p-2 lg:p-4">
        <ul className="flex flex-col gap-1">
          {topLinks.map(({ href, label, icon: Icon, count, countLabel }) => {
            const isActive = pathname === href;

            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  aria-label={`${label}, ${count} ${countLabel}`}
                  className={`${linkClass} ${isActive ? activeClass : idleClass}`}>
                  <span className="flex items-center gap-2 font-medium">
                    <Icon size={16} />
                    <span className="hidden lg:inline">{label}</span>
                  </span>
                  <span
                    className={`hidden lg:inline text-xs ${isActive ? "text-accent" : "text-text-tertiary"}`}>
                    {formatCount(count)}
                  </span>
                </Link>
              </li>
            );
          })}

          <div className="border-t border-border w-7/8 mt-(--space-4) mx-auto"></div>
        </ul>

        {/* Categories */}

        <p className="hidden lg:block px-3 mt-6 mb-2 text-xs font-medium uppercase tracking-wide text-text-tertiary">
          Categories
        </p>
        <ul className="flex flex-col gap-1 mt-6 lg:mt-0">
          {data.categories.map((category) => {
            const isOpen = openIds.has(category.id);

            return (
              <li key={category.id}>
                <button
                  type="button"
                  onClick={() => toggleCategory(category.id)}
                  aria-expanded={isOpen}
                  aria-label={`${category.name}, ${category.unread} unread`}
                  className={`w-full ${linkClass} ${idleClass}`}>
                  <span className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${getCategoryDot(category.name)}`}
                      aria-hidden="true"
                    />
                    <span className="hidden lg:inline">{category.name}</span>
                  </span>
                  <span className="hidden lg:inline text-xs text-text-tertiary">
                    {formatCount(category.unread)}
                  </span>
                </button>

                {/* Feeds in this category */}

                {isOpen && (
                  <ul className="hidden lg:flex flex-col gap-0.5 mt-1 ml-3">
                    {category.feeds.map((feed) => (
                      <li
                        key={feed.id}
                        className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs text-text-secondary">
                        <span className="flex items-center gap-2 min-w-0">
                          {/* Letter icon, same colors as the article list */}
                          <SourceIcon
                            name={feed.name}
                            className="w-4 h-4 rounded-sm text-[10px]"
                          />
                          <span className="truncate">{feed.name}</span>
                        </span>
                        <span className="text-text-tertiary shrink-0">
                          {formatCount(feed.unread)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}

          <div className="border-t border-border w-7/8 mt-(--space-4) mx-auto"></div>
        </ul>
      </nav>

      <div className="flex items-center gap-2 px-4 py-3 border-t border-border text-xs text-text-secondary font-bold shrink-0">
        <CheckCircle2 size={14} className="text-success" aria-hidden="true" />
        <span className="hidden lg:inline">All feeds healthy</span>
      </div>
    </aside>
  );
}
