import { MESSAGE_REACTIONS } from "@/constants/messages/messages.constants";
import { formatClock } from "@/lib/format/format-clock";
import type { ChatMessage } from "@/types/messages";

/**
 * A message as a bubble shows it: its clock time ("Sending…" while on its way), and per reaction
 * how many gave it and whether I did.
 */
export function toMessageView(message: ChatMessage, myId: string | undefined) {
  const reactionCounts = MESSAGE_REACTIONS.map((reaction) => {
    const given = message.reactions.filter((item) => item.kind === reaction.kind);
    return {
      ...reaction,
      count: given.length,
      countLabel: given.length > 1 ? String(given.length) : "",
      mine: given.some((item) => item.userId === myId),
    };
  });

  return {
    ...message,
    time: message.pending ? "Sending…" : formatClock(message.createdAt),
    reactionCounts,
    /** Only the reactions someone gave, shown under the bubble. */
    givenReactions: reactionCounts.filter((reaction) => reaction.count > 0),
  };
}

export type MessageView = ReturnType<typeof toMessageView>;
