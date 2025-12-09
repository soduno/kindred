import "@/scss/components/ui/segmented-control.scss";

interface Segment<T extends string> {
  id: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  segments: readonly Segment<T>[];
  selected: T;
  onSelect: (id: T) => void;
}

export function SegmentedControl<T extends string>({ label, segments, selected, onSelect }: SegmentedControlProps<T>) {
  return (
    <fieldset className="segmented_control">
      <legend className="segmented_control_legend">{label}</legend>
      {segments.map((segment) => (
        <button
          key={segment.id}
          type="button"
          className="segmented_control_segment"
          aria-pressed={segment.id === selected}
          onClick={() => onSelect(segment.id)}
        >
          {segment.label}
        </button>
      ))}
    </fieldset>
  );
}
