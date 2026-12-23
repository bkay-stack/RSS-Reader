import type { ReactNode } from "react";

type SettingsSectionProps = {
  title: string;
  icon: ReactNode;
  children: ReactNode;
};

// A titled group of settings.
export default function SettingsSection({ title, icon, children }: SettingsSectionProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2 px-1">
        <span className="text-accent">{icon}</span>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
          {title}
        </h2>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">{children}</div>
    </section>
  );
}
