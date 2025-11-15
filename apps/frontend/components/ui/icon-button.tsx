import type { ButtonHTMLAttributes } from "react";
import { Icon } from "@/components/ui/icon";
import type { IconName, IconSize } from "@/components/ui/icon.constants";
import "@/scss/components/ui/icon-button.scss";

const ICON_SIZE: Record<"sm" | "md" | "lg", IconSize> = { sm: "xs", md: "sm", lg: "md" };

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  "aria-label": string;
  tone?: "quiet" | "brand";
  size?: "sm" | "md" | "lg";
}

export function IconButton({ icon, tone = "quiet", size = "md", type = "button", ...buttonProps }: IconButtonProps) {
  return (
    <button className="icon_button" data-tone={tone} data-size={size} type={type} {...buttonProps}>
      <Icon name={icon} size={ICON_SIZE[size]} />
    </button>
  );
}
