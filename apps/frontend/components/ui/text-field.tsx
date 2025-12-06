import { type InputHTMLAttributes, type ReactNode, useId } from "react";
import type { HintTone } from "@/types/ui";
import "@/scss/components/ui/text-field.scss";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  hintTone?: HintTone;
  leadingText?: string;
  children?: ReactNode;
}

export function TextField({ label, hint, hintTone = "muted", leadingText, children, ...inputProps }: TextFieldProps) {
  const hintId = useId();

  return (
    <label className="text_field">
      {label}
      <span className="text_field_control" data-leading={leadingText ? "true" : undefined}>
        {leadingText && (
          <span className="text_field_leading" aria-hidden="true">
            {leadingText}
          </span>
        )}
        <input className="text_field_input" aria-describedby={hint ? hintId : undefined} {...inputProps} />
      </span>
      {children}
      {hint && (
        <span id={hintId} className="text_field_hint" data-tone={hintTone}>
          {hint}
        </span>
      )}
    </label>
  );
}
