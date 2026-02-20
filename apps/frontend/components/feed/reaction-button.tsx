import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/components/ui/icon.constants";
import "@/scss/components/feed/reaction-button.scss";

interface ReactionButtonProps {
  icon: IconName;
  label: string;
  count: string;
  active: boolean;
  onClick: () => void;
}

export function ReactionButton({ icon, label, count, active, onClick }: ReactionButtonProps) {
  return (
    <button type="button" className="reaction_button" aria-pressed={active} aria-label={label} onClick={onClick}>
      <Icon name={icon} size="sm" />
      {count}
    </button>
  );
}
