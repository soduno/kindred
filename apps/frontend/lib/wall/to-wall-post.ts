import type { FeedItem } from "@some/contracts";
import { REACTION_KINDS } from "@some/contracts";
import { toPerson } from "@/lib/people/to-person";
import type { WallPost } from "@/types/wall";

/** `ownerId` is whose wall or posts these are; anyone else's post on it is a guest post. */
export function toWallPost(item: FeedItem, ownerId: string): WallPost {
  return {
    id: item.id,
    author: toPerson(item.author),
    handle: item.author.handle,
    isGuest: item.authorId !== ownerId,
    createdAt: item.createdAt,
    body: item.body,
    reactions: REACTION_KINDS.map((kind) => ({ kind, count: item.reactions[kind] ?? 0 })).filter(
      (reaction) => reaction.count > 0,
    ),
  };
}
