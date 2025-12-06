import type { TextareaHTMLAttributes } from "react";
import "@/scss/components/ui/text-area.scss";

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
}

export function TextArea({ label, hint, ...textareaProps }: TextAreaProps) {
  return (
    <label className="text_area">
      {label}
      <textarea className="text_area_control" {...textareaProps} />
      {hint && <span className="text_area_hint">{hint}</span>}
    </label>
  );
}
