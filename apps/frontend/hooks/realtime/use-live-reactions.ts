import { REACTION_KINDS } from "@some/contracts";
import { useQueryClient } from "@tanstack/react-query";
import { useRealtimeEvent } from "@/hooks/realtime/use-realtime-event";
import { discussionsKeys } from "@/lib/api/discussions/discussions.keys";
import { feedKeys } from "@/lib/api/feed/feed.keys";
import { postKeys } from "@/lib/api/post/post.keys";
import { wallKeys } from "@/lib/api/wall/wall.keys";
import { replacePost } from "@/lib/feed/replace-post";
import type { GroupThread } from "@/types/discussions";
import type { FeedPost } from "@/types/feed";
import type { PostDetail } from "@/types/post";
import type { WallPost } from "@/types/wall";

/**
 * The one listener for `reaction.updated`: someone reacted to a post on screen, so its counts change
 * wherever it's cached. My own reaction stays as it was; only the totals come from the event.
 */
export function useLiveReactions() {
  const queryClient = useQueryClient();

  useRealtimeEvent("reaction.updated", ({ postId, reactionTotal, reactions }) => {
    const withCounts = (post: FeedPost): FeedPost => ({ ...post, reactions });

    queryClient.setQueriesData<FeedPost[]>({ queryKey: feedKeys.lists() }, (posts) => {
      const post = posts?.find((candidate) => candidate.id === postId);
      return post ? replacePost(posts, withCounts(post)) : posts;
    });
    queryClient.setQueryData<PostDetail>(
      postKeys.detail(postId),
      (detail) => detail && { ...detail, post: withCounts(detail.post) },
    );
    queryClient.setQueriesData<GroupThread[]>({ queryKey: discussionsKeys.threadLists() }, (threads) =>
      threads?.map((thread) => (thread.id === postId ? { ...thread, reactionTotal } : thread)),
    );
    queryClient.setQueriesData<WallPost[]>({ queryKey: wallKeys.postLists() }, (posts) =>
      posts?.map((post) =>
        post.id === postId
          ? {
              ...post,
              reactions: REACTION_KINDS.map((kind) => ({ kind, count: reactions[kind] ?? 0 })).filter(
                (reaction) => reaction.count > 0,
              ),
            }
          : post,
      ),
    );
  });
}
