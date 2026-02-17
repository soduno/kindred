import type { ReactionCounts, ReactionResult } from "@some/contracts";
import type { FeedPost, ReactionKind } from "@/types/feed";

/** The post as it looks once the viewer's reaction is `kind` (null removes it). */
export function applyReaction(post: FeedPost, kind: ReactionKind | null): FeedPost {
  const reactions: ReactionCounts = { ...post.reactions };

  if (post.myReaction) reactions[post.myReaction] = (reactions[post.myReaction] ?? 1) - 1;
  if (kind) reactions[kind] = (reactions[kind] ?? 0) + 1;

  return { ...post, reactions, myReaction: kind };
}

/** The server's counts after the change, which may include other people's reactions meanwhile. */
export function withReactionResult(post: FeedPost, result: ReactionResult): FeedPost {
  return { ...post, reactions: result.reactions, myReaction: result.myReaction };
}
