import type { InputHTMLAttributes, ReactNode } from "react";
import "@/scss/components/ui/checkbox.scss";

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  children: ReactNode;
}

export function Checkbox({ children, ...inputProps }: CheckboxProps) {
  return (
    <label className="checkbox">
      <input type="checkbox" className="checkbox_input" {...inputProps} />
      <span>{children}</span>
    </label>
  );
}
