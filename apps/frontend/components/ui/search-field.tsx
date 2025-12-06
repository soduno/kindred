import type { InputHTMLAttributes } from "react";
import { Icon } from "@/components/ui/icon";
import "@/scss/components/ui/search-field.scss";

interface SearchFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
}

export function SearchField({ label, ...inputProps }: SearchFieldProps) {
  return (
    <label className="search_field">
      <span className="search_field_label">{label}</span>
      <span className="search_field_icon">
        <Icon name="search" size="sm" />
      </span>
      <input type="search" className="search_field_input" {...inputProps} />
    </label>
  );
}
