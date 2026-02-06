import { usePostMenu } from "@/hooks/feed/use-post-menu";
import { useSetReaction } from "@/hooks/feed/use-set-reaction";
import { reactionRow } from "@/lib/feed/reaction-row";
import { formatCount } from "@/lib/format/format-count";
import { formatTimeAgo } from "@/lib/format/format-time-ago";
import { postHref } from "@/lib/post/post-href";
import { handleHref } from "@/lib/profiles/handle-href";
import type { FeedPost, ReactionKind } from "@/types/feed";

export function usePostCard(post: FeedPost) {
  const setReaction = useSetReaction();
  const menuItems = usePostMenu(post.id);

  const reactions = reactionRow(post.reactions, post.myReaction);

  function react(kind: ReactionKind) {
    setReaction.mutate({ post, kind: post.myReaction === kind ? null : kind });
  }

  return {
    author: post.author,
    authorHref: handleHref(post.handle),
    meta: `@${post.handle} · ${formatTimeAgo(post.createdAt)}`,
    body: post.body,
    reactions,
    commentCount: formatCount(post.commentCount),
    postHref: postHref(post.id),
    menuItems,
    onReact: react,
  };
}
