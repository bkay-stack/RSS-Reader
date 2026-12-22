import { Compass, FileText, Newspaper } from "lucide-react";

// The main pages, for the desktop navbar and the phone menu (which adds the icons).
export const navLinks = [
  { href: "/dashboard", label: "Feed", icon: FileText },
  { href: "/dashboard/digest", label: "Digest", icon: Newspaper },
  { href: "/dashboard/discover", label: "Discover", icon: Compass },
];
