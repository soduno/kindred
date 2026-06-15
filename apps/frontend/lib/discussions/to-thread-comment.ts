import type { FeedItem } from "@some/contracts";
import { toPerson } from "@/lib/people/to-person";
import type { ThreadComment } from "@/types/discussions";

/** A reply to a discussion; any reaction on it counts as a like. */
export function toThreadComment(item: FeedItem, threadId: string): ThreadComment {
  return {
    id: item.id,
    author: toPerson(item.author),
    handle: item.author.handle,
    text: item.body,
    createdAt: item.createdAt,
    likes: item.reactionTotal,
    liked: item.myReaction !== null,
    isReply: item.replyToId !== threadId,
  };
}
