import { ICON_PATHS, type IconName, type IconSize } from "@/components/ui/icon.constants";
import "@/scss/components/ui/icon.scss";

export function Icon({ name, size = "md" }: { name: IconName; size?: IconSize }) {
  return (
    <svg
      className="icon"
      data-size={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICON_PATHS[name].map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}
