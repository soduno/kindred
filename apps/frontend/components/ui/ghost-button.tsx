import type { ButtonHTMLAttributes } from "react";
import "@/scss/components/ui/ghost-button.scss";

interface GhostButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: "dark" | "light";
}

export function GhostButton({ tone = "dark", type = "button", children, ...buttonProps }: GhostButtonProps) {
  return (
    <button className="ghost_button" data-tone={tone} type={type} {...buttonProps}>
      {children}
    </button>
  );
}
