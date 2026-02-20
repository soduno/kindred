import { ReactionButton } from "@/components/feed/reaction-button";
import type { ReactionRow } from "@/lib/feed/reaction-row";
import type { ReactionKind } from "@/types/feed";
import "@/scss/components/feed/reaction-bar.scss";

interface ReactionBarProps {
  row: ReactionRow;
  onReact: (kind: ReactionKind) => void;
}

/** Love, Dislike and the used reactions in a row; the rest pop out in a box above it on hover or focus. */
export function ReactionBar({ row, onReact }: ReactionBarProps) {
  return (
    <div className="reaction_bar">
      {row.shown.map((reaction) => (
        <ReactionButton
          key={reaction.kind}
          icon={reaction.icon}
          label={reaction.label}
          count={reaction.count}
          active={reaction.active}
          onClick={() => onReact(reaction.kind)}
        />
      ))}
      {row.more.length > 0 && (
        <div className="reaction_bar_more">
          <fieldset className="reaction_bar_box" aria-label="More reactions">
            {row.more.map((reaction) => (
              <ReactionButton
                key={reaction.kind}
                icon={reaction.icon}
                label={reaction.label}
                count={reaction.name}
                active={reaction.active}
                onClick={() => onReact(reaction.kind)}
              />
            ))}
          </fieldset>
        </div>
      )}
    </div>
  );
}
