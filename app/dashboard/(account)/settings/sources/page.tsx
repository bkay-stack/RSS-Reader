import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/account/PageHeader";
import GuestNotice from "@/components/dashboard/account/settings/GuestNotice";
import ImportSources from "@/components/dashboard/account/settings/ImportSources";
import SettingsCard from "@/components/dashboard/account/settings/SettingsCard";
import { getUserTopics } from "@/lib/opml/getUserTopics";
import { requireUser } from "@/lib/supabase/requireUser";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Import and export" };

export default async function SourcesPage() {
  const supabase = await createClient();
  const [user, topics] = await Promise.all([
    requireUser(),
    getUserTopics(supabase),
  ]);
  const followedUrls = topics.flatMap(({ feeds }) => feeds.map((f) => f.feedUrl));

  return (
    <div className="stagger-in flex flex-col gap-6">
      <PageHeader
        title="Import and export"
        description="Move your sources between Frontpage and other feed readers."
        backHref="/dashboard/settings"
        backLabel="Back to settings"
      />

      {user.is_anonymous ? (
        <GuestNotice text="Sign up to import sources from another reader." />
      ) : (
        <SettingsCard>
          <div>
            <h2 className="font-semibold text-text-primary">Import</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Pick an OPML file from another reader. You&apos;ll see what&apos;s
              in it before anything is added.
            </p>
          </div>
          <ImportSources followedUrls={followedUrls} />
        </SettingsCard>
      )}

      <SettingsCard>
        <div>
          <h2 className="font-semibold text-text-primary">Export</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Download the sources you follow, grouped by topic, as an OPML file.
          </p>
        </div>
        {/* A plain link: the browser downloads the file. */}
        <a
          href="/api/opml"
          download
          className="self-start rounded-md border border-border px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent pointer-coarse:py-3">
          Download OPML
        </a>
      </SettingsCard>
    </div>
  );
}
