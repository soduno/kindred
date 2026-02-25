import type { FeedItem } from "@some/contracts";
import { REACTIONS } from "@/constants/feed/feed.constants";
import { toPerson } from "@/lib/people/to-person";
import type { PostReply } from "@/types/post";

const NO_REACTIONS = "No reactions yet";

/** The reply's most used reaction, e.g. "Love 6". */
function reactionLabelOf(item: FeedItem): string {
  const top = REACTIONS.map((reaction) => ({ label: reaction.label, count: item.reactions[reaction.kind] ?? 0 }))
    .filter((reaction) => reaction.count > 0)
    .sort((a, b) => b.count - a.count)[0];
  return top ? `${top.label} ${top.count}` : NO_REACTIONS;
}

export function toPostReply(item: FeedItem, postId: string): PostReply {
  return {
    id: item.id,
    author: toPerson(item.author),
    handle: item.author.handle,
    createdAt: item.createdAt,
    body: item.body,
    reactionLabel: reactionLabelOf(item),
    isReply: item.replyToId !== postId,
  };
}
