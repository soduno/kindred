import "@/scss/components/ui/filter-chips.scss";

interface Chip<T extends string> {
  id: T;
  label: string;
}

interface FilterChipsProps<T extends string> {
  label: string;
  chips: readonly Chip<T>[];
  selected: T;
  onSelect: (id: T) => void;
}

export function FilterChips<T extends string>({ label, chips, selected, onSelect }: FilterChipsProps<T>) {
  return (
    <div className="filter_chips" role="tablist" aria-label={label}>
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          role="tab"
          className="filter_chips_chip"
          aria-selected={chip.id === selected}
          onClick={() => onSelect(chip.id)}
        >
          {chip.label}
        </button>
      ))}
    </div>
  );
}
