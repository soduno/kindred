import { useId } from "react";
import "@/scss/components/ui/radio-cards.scss";

interface RadioOption<T extends string> {
  id: T;
  label: string;
  hint: string;
}

interface RadioCardsProps<T extends string> {
  legend: string;
  options: readonly RadioOption<T>[];
  selected: T;
  onSelect: (id: T) => void;
}

export function RadioCards<T extends string>({ legend, options, selected, onSelect }: RadioCardsProps<T>) {
  const name = useId();

  return (
    <fieldset className="radio_cards">
      <legend className="radio_cards_legend">{legend}</legend>
      {options.map((option) => (
        <label key={option.id} className="radio_cards_option">
          <input
            type="radio"
            className="radio_cards_input"
            name={name}
            value={option.id}
            checked={option.id === selected}
            onChange={() => onSelect(option.id)}
          />
          <span className="radio_cards_text">
            <span className="radio_cards_label">{option.label}</span>
            <span className="radio_cards_hint">{option.hint}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
