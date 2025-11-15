import type { ButtonHTMLAttributes } from "react";
import "@/scss/components/ui/compact-button.scss";

interface CompactButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: "brand" | "quiet";
  size?: "sm" | "md" | "lg";
}

export function CompactButton({
  tone = "quiet",
  size = "sm",
  type = "button",
  children,
  ...buttonProps
}: CompactButtonProps) {
  return (
    <button className="compact_button" data-tone={tone} data-size={size} type={type} {...buttonProps}>
      {children}
    </button>
  );
}
