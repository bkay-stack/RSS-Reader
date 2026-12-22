const ROWS = [1, 2, 3, 4, 5, 6, 7, 8];

// Grey placeholder shown while a dashboard page loads.
export default function PageSkeleton() {
  return (
    <div role="status" className="w-full">
      <span className="sr-only">Loading…</span>
      <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
        <div className="border-b border-border px-3 py-4 sm:px-6">
          <div className="h-7 w-40 rounded bg-bg-tertiary" />
        </div>

        {ROWS.map((row) => (
          <div
            key={row}
            className="flex flex-col gap-2 border-b border-border px-3 py-4 sm:px-6">
            <div className="h-3 w-32 rounded bg-bg-tertiary" />
            <div className="h-4 w-3/4 rounded bg-bg-tertiary" />
            <div className="h-3 w-1/2 rounded bg-bg-tertiary" />
          </div>
        ))}
      </div>
    </div>
  );
}
