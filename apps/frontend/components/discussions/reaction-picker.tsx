import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/components/ui/icon.constants";
import type { GroupReactionKind } from "@/types/discussions";
import "@/scss/components/discussions/reaction-picker.scss";

interface PickerReaction {
  kind: GroupReactionKind;
  label: string;
  icon: IconName;
  selected: boolean;
}

interface ReactionPickerProps {
  reactions: PickerReaction[];
  onPick: (kind: GroupReactionKind) => void;
}

export function ReactionPicker({ reactions, onPick }: ReactionPickerProps) {
  return (
    <fieldset className="reaction_picker">
      <legend className="reaction_picker_legend">Reactions</legend>
      {reactions.map((reaction) => (
        <button
          key={reaction.kind}
          type="button"
          className="reaction_picker_option"
          aria-label={reaction.label}
          aria-pressed={reaction.selected}
          title={reaction.label}
          onClick={() => onPick(reaction.kind)}
        >
          <Icon name={reaction.icon} size="md" />
        </button>
      ))}
    </fieldset>
  );
}
