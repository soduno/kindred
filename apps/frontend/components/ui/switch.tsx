import "@/scss/components/ui/switch.scss";

interface SwitchProps {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Switch({ label, hint, checked, onChange }: SwitchProps) {
  return (
    <button type="button" role="switch" className="switch" aria-checked={checked} onClick={() => onChange(!checked)}>
      <span className="switch_text">
        <span className="switch_label">{label}</span>
        {hint && <span className="switch_hint">{hint}</span>}
      </span>
      <span className="switch_track">
        <span className="switch_knob" />
      </span>
    </button>
  );
}
