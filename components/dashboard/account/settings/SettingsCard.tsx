import type { ReactNode } from "react";

// The white box around an account form.
export default function SettingsCard({ children }: { children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-6">
      {children}
    </section>
  );
}
