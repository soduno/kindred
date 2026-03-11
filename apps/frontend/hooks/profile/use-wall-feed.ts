import { REACTIONS } from "@/constants/feed/feed.constants";
import { PROFILE_TAB_EMPTY, WALL_AUDIENCE_SENTENCE } from "@/constants/wall/wall.constants";
import { useSession } from "@/hooks/auth/use-session";
import { useWatchPosts } from "@/hooks/realtime/use-watch-posts";
import { useApproveWallPost } from "@/hooks/wall/use-approve-wall-post";
import { useDeclineWallPost } from "@/hooks/wall/use-decline-wall-post";
import { usePendingWallPosts } from "@/hooks/wall/use-pending-wall-posts";
import { useRemoveWallPost } from "@/hooks/wall/use-remove-wall-post";
import { useWallPosts } from "@/hooks/wall/use-wall-posts";
import { useWallSettings } from "@/hooks/wall/use-wall-settings";
import { formatTimeAgo } from "@/lib/format/format-time-ago";
import { handleHref } from "@/lib/profiles/handle-href";
import type { ProfileTab } from "@/types/wall";

const REACTION_LABEL = new Map(REACTIONS.map((reaction) => [reaction.kind, reaction.label]));

/** My own wall: posts for the tab, guests' posts waiting for approval, and who may post. */
export function useWallFeed(tab: ProfileTab) {
  const myId = useSession()?.user.id;
  const wall = useWallPosts(myId, tab);
  const settings = useWallSettings().data;
  const reviewing = settings ? settings.audience !== "me" && settings.reviewFirst : false;
  const pending = usePendingWallPosts(reviewing && tab === "wall");
  const approve = useApproveWallPost();
  const decline = useDeclineWallPost();
  const remove = useRemoveWallPost();
  useWatchPosts((wall.data ?? []).map((post) => post.id));

  const posts = (wall.data ?? []).map((post) => ({
    ...post,
    timeAgo: formatTimeAgo(post.createdAt),
    authorHref: handleHref(post.handle),
    verb: post.isGuest ? "posted on your wall" : "",
    reactionLabels: post.reactions.map(
      (reaction) => `${REACTION_LABEL.get(reaction.kind) ?? reaction.kind} ${reaction.count}`,
    ),
  }));

  const audienceSentence = settings
    ? `${WALL_AUDIENCE_SENTENCE[settings.audience]}${reviewing ? ", after approval" : ""}`
    : "";

  return {
    loading: wall.isPending,
    showAudience: tab === "wall" && settings !== undefined,
    audienceSentence,
    pending:
      reviewing && tab === "wall"
        ? (pending.data ?? []).map((post) => ({
            ...post,
            timeAgo: formatTimeAgo(post.createdAt),
            authorHref: handleHref(post.handle),
          }))
        : [],
    posts,
    empty: wall.isSuccess && posts.length === 0,
    emptyText: PROFILE_TAB_EMPTY[tab],
    onApprove: (postId: string) => approve.mutate(postId),
    onDecline: (postId: string) => decline.mutate(postId),
    onRemove: (postId: string) => remove.mutate(postId),
  };
}
