import type { ReactionCounts } from "@some/contracts";
import { PINNED_REACTIONS, REACTIONS } from "@/constants/feed/feed.constants";
import { formatCount } from "@/lib/format/format-count";
import type { ReactionKind } from "@/types/feed";

/**
 * The reaction buttons under a post, split in two: `shown` are always in the row (Love, Dislike, and
 * any that someone has used or that's mine); `more` pop out above the row on hover or focus.
 */
export function reactionRow(reactions: ReactionCounts, myReaction: ReactionKind | null) {
  const buttons = REACTIONS.map((reaction) => {
    const total = reactions[reaction.kind] ?? 0;
    const active = myReaction === reaction.kind;
    return {
      kind: reaction.kind,
      icon: reaction.icon,
      name: reaction.label,
      label: total > 0 ? `${reaction.label}, ${formatCount(total)}` : reaction.label,
      /** Empty while nobody has used it, so the row never shows a "0". */
      count: total > 0 ? formatCount(total) : "",
      active,
      pinned: PINNED_REACTIONS.includes(reaction.kind) || total > 0 || active,
    };
  });

  return {
    shown: buttons.filter((button) => button.pinned),
    more: buttons.filter((button) => !button.pinned),
  };
}

export type ReactionRow = ReturnType<typeof reactionRow>;
