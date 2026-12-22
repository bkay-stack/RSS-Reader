import { getSourceColor } from "@/lib/getSourceColor";

type SourceIconProps = {
  name: string;
  className: string; // size and shape
};

// A feed's icon: its first letter on its own color.
export default function SourceIcon({ name, className }: SourceIconProps) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center font-semibold text-white ${getSourceColor(name)} ${className}`}>
      {name.charAt(0)}
    </span>
  );
}
