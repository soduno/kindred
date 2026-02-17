import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { setReaction } from "@/lib/api/feed/feed.api";
import { feedKeys } from "@/lib/api/feed/feed.keys";
import { postKeys } from "@/lib/api/post/post.keys";
import { applyReaction, withReactionResult } from "@/lib/feed/apply-reaction";
import { replacePost } from "@/lib/feed/replace-post";
import type { FeedPost, ReactionKind } from "@/types/feed";
import type { PostDetail } from "@/types/post";

interface ReactionChange {
  post: FeedPost;
  kind: ReactionKind | null;
}

/** Optimistic reaction on a post, kept in step in the feed lists and on the post's own page. */
export function useSetReaction() {
  const client = useApi();
  const queryClient = useQueryClient();
  const listsKey = feedKeys.lists();

  function writePost(post: FeedPost) {
    queryClient.setQueriesData<FeedPost[]>({ queryKey: listsKey }, (posts) => replacePost(posts, post));
    queryClient.setQueryData<PostDetail>(postKeys.detail(post.id), (detail) => detail && { ...detail, post });
  }

  return useMutation({
    mutationFn: ({ post, kind }: ReactionChange) => setReaction(client, post.id, kind),
    onMutate: async ({ post, kind }) => {
      await queryClient.cancelQueries({ queryKey: listsKey });
      await queryClient.cancelQueries({ queryKey: postKeys.detail(post.id) });
      const snapshot = queryClient.getQueriesData<FeedPost[]>({ queryKey: listsKey });
      writePost(applyReaction(post, kind));
      return { snapshot, previous: post };
    },
    onError: (_error, _change, context) => {
      if (!context) return;
      for (const [key, posts] of context.snapshot) {
        queryClient.setQueryData(key, posts);
      }
      queryClient.setQueryData<PostDetail>(
        postKeys.detail(context.previous.id),
        (detail) => detail && { ...detail, post: context.previous },
      );
    },
    onSuccess: (result, { post }) => writePost(withReactionResult(post, result)),
  });
}
