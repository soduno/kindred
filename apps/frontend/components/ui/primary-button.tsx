import type { ButtonHTMLAttributes } from "react";
import "@/scss/components/ui/primary-button.scss";

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  busy?: boolean;
}

export function PrimaryButton({
  busy = false,
  disabled,
  type = "button",
  children,
  ...buttonProps
}: PrimaryButtonProps) {
  return (
    <button
      className="primary_button"
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...buttonProps}
    >
      {children}
    </button>
  );
}
