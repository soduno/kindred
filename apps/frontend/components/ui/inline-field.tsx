import type { InputHTMLAttributes } from "react";
import "@/scss/components/ui/inline-field.scss";

interface InlineFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label: string;
  size?: "sm" | "md" | "lg";
}

/** A text input whose label is for screen readers only, for composers where the context names it. */
export function InlineField({ label, size = "md", ...inputProps }: InlineFieldProps) {
  return (
    <label className="inline_field">
      <span className="inline_field_label">{label}</span>
      <input className="inline_field_input" data-size={size} {...inputProps} />
    </label>
  );
}
