import type { FeedItem } from "@some/contracts";
import { toPerson } from "@/lib/people/to-person";
import type { FeedPost } from "@/types/feed";

export function toFeedPost(item: FeedItem): FeedPost {
  return {
    id: item.id,
    author: toPerson(item.author),
    handle: item.author.handle,
    createdAt: item.createdAt,
    body: item.body,
    reactions: item.reactions,
    myReaction: item.myReaction,
    commentCount: item.replyCount,
  };
}
