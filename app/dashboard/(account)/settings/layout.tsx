import type { Metadata } from "next";

// The settings page runs in the browser, so its title has to live here.
export const metadata: Metadata = {
  title: { default: "Settings", template: "%s · Frontpage" },
};

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
