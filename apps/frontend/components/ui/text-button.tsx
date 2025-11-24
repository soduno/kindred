import type { ButtonHTMLAttributes } from "react";
import "@/scss/components/ui/text-button.scss";

interface TextButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: "link" | "muted";
}

export function TextButton({ tone = "link", type = "button", children, ...buttonProps }: TextButtonProps) {
  return (
    <button className="text_button" data-tone={tone} type={type} {...buttonProps}>
      {children}
    </button>
  );
}
