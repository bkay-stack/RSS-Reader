import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/shared/theme/theme-provider";
import ConnectionNotice from "@/components/shared/ConnectionNotice";
import SavedTextSize from "@/components/shared/SavedTextSize";
import "./globals.css";

// "optional" stops the text changing size after it is on screen.
// "opsz" keeps headings the same width if a browser extension adds its own Inter.
const inter = Inter({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-sans",
  display: "optional",
  fallback: ["system-ui", "sans-serif"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "optional",
  fallback: ["monospace"],
});

const title = "Frontpage — Your internet, curated";
const description =
  "One beautiful home for every RSS and Atom feed you follow.";

// Pages set their own short title, shown as "Saved · Frontpage".
export const metadata: Metadata = {
  title: { default: title, template: "%s · Frontpage" },
  description,
  openGraph: { title, description, siteName: "Frontpage", type: "website" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}>
      <body className="h-full bg-bg-primary text-text-primary">
        {/* Not in a <head> tag: hosts like Netlify add to <head>, which breaks hydration. */}
        <SavedTextSize />
        <ThemeProvider>{children}</ThemeProvider>
        <ConnectionNotice />
      </body>
    </html>
  );
}
