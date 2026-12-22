import type { ReadingStats } from "@/lib/account/getReadingStats";

function Stat({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="flex flex-col-reverse items-center justify-end gap-1 px-2 text-center">
      <dt className="text-xs text-text-secondary">{label}</dt>
      {/* On phones, large text stops growing before the numbers touch. */}
      <dd className="text-2xl max-sm:text-[length:min(var(--text-2xl),9vw)] font-semibold text-text-primary">
        {value?.toLocaleString("en-US") ?? "–"}
      </dd>
    </div>
  );
}

// How much the user reads and how many feeds they follow.
export default function ProfileStats({ stats }: { stats: ReadingStats }) {
  return (
    <section
      aria-label="Reading stats"
      className="rounded-xl border border-border bg-surface p-5 shadow-sm">
      <dl className="grid grid-cols-3 divide-x divide-border">
        <Stat label="Read in 7 days" value={stats.readLast7Days} />
        <Stat label="Read in 30 days" value={stats.readLast30Days} />
        <Stat label="Feeds followed" value={stats.feedCount} />
      </dl>
    </section>
  );
}
