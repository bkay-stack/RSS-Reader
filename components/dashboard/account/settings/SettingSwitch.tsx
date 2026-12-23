const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--color-surface)]";

const pressable =
  "transition-all duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60";

type SettingSwitchProps = {
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
};

// A setting with an on/off switch.
export default function SettingSwitch({
  title,
  description,
  checked,
  disabled,
  onChange,
}: SettingSwitchProps) {
  return (
    <div className="flex items-center justify-between gap-4 p-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-text-primary">{title}</p>
        <p className="mt-1 text-xs text-text-secondary">{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        disabled={disabled}
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-transparent ${pressable} ${focusRing} ${
          checked ? "bg-accent" : "bg-text-tertiary"
        }`}>
        <span
          className={`h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-200 ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}
