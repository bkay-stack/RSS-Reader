"use client";

// Catches errors outside the dashboard pages, which have their own error.tsx.
export default function RootError({ retry }: { retry: () => void }) {
  return (
    <main
      role="alert"
      className="stagger-in flex flex-col items-center gap-3 px-6 py-16 text-center">
      <h1 className="text-lg font-semibold">Something went wrong</h1>
      <p className="text-sm text-text-secondary">
        This is on our side. Please try again in a moment.
      </p>
      <button
        type="button"
        onClick={retry}
        className="mt-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover">
        Try again
      </button>
    </main>
  );
}
