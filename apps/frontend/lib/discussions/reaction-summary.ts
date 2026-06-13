import type { IconName } from "@/components/ui/icon.constants";
import { GROUP_REACTIONS } from "@/constants/discussions/discussions.constants";
import { formatCount } from "@/lib/format/format-count";
import type { GroupThread } from "@/types/discussions";

export interface ReactionSummary {
  topIcons: IconName[];
  text: string;
}

const DEFAULT_ICON: IconName = "heart";

/** The votes line under a discussion: my reaction's icon first, then how many in all. */
export function reactionSummary(thread: GroupThread): ReactionSummary {
  const mine = GROUP_REACTIONS.find((reaction) => reaction.kind === thread.myReaction);
  const topIcons: IconName[] = thread.reactionTotal > 0 ? [mine?.icon ?? DEFAULT_ICON] : [];

  if (thread.reactionTotal === 0) return { topIcons, text: "Be the first to react" };
  if (mine && thread.reactionTotal === 1) return { topIcons, text: "You" };
  if (mine) return { topIcons, text: `You and ${formatCount(thread.reactionTotal - 1)} others` };
  return { topIcons, text: formatCount(thread.reactionTotal) };
}
