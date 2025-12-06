import type { SelectHTMLAttributes } from "react";
import "@/scss/components/ui/select-field.scss";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
}

export function SelectField({ label, options, ...selectProps }: SelectFieldProps) {
  return (
    <label className="select_field">
      {label}
      <select className="select_field_control" {...selectProps}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
