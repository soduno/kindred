import "@/scss/components/ui/swatch-picker.scss";

interface Swatch<T extends string> {
  id: T;
  label: string;
}

interface SwatchPickerProps<T extends string> {
  legend: string;
  swatches: readonly Swatch<T>[];
  selected: T;
  onSelect: (id: T) => void;
}

export function SwatchPicker<T extends string>({ legend, swatches, selected, onSelect }: SwatchPickerProps<T>) {
  return (
    <fieldset className="swatch_picker">
      <legend className="swatch_picker_legend">{legend}</legend>
      <div className="swatch_picker_row">
        {swatches.map((swatch) => (
          <button
            key={swatch.id}
            type="button"
            className="swatch_picker_swatch"
            data-swatch={swatch.id}
            aria-label={swatch.label}
            aria-pressed={swatch.id === selected}
            onClick={() => onSelect(swatch.id)}
          />
        ))}
      </div>
    </fieldset>
  );
}
