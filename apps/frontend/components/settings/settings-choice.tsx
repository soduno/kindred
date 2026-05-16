import { SegmentedControl } from "@/components/ui/segmented-control";
import "@/scss/components/settings/settings-choice.scss";

interface SettingsChoiceProps<T extends string> {
  label: string;
  hint: string;
  segments: readonly { id: T; label: string }[];
  selected: T;
  onSelect: (id: T) => void;
}

export function SettingsChoice<T extends string>({
  label,
  hint,
  segments,
  selected,
  onSelect,
}: SettingsChoiceProps<T>) {
  return (
    <div className="settings_choice">
      <div className="settings_choice_text">
        <p className="settings_choice_label">{label}</p>
        <p className="settings_choice_hint">{hint}</p>
      </div>
      <SegmentedControl label={label} segments={segments} selected={selected} onSelect={onSelect} />
    </div>
  );
}
