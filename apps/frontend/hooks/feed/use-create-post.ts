import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { createPost } from "@/lib/api/feed/feed.api";
import { feedKeys } from "@/lib/api/feed/feed.keys";
import { meKeys } from "@/lib/api/me/me.keys";
import { toFeedPost } from "@/lib/feed/to-feed-post";
import type { FeedPost } from "@/types/feed";

export function useCreatePost() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: string) => toFeedPost(await createPost(client, { body })),
    onSuccess: (post) => {
      // The live `post.created` can refetch the feed before this runs, so the post may be there already.
      queryClient.setQueriesData<FeedPost[]>(
        { queryKey: feedKeys.lists() },
        (posts) => posts && [post, ...posts.filter((shown) => shown.id !== post.id)],
      );
      // The post count on my profile card moved.
      queryClient.invalidateQueries({ queryKey: meKeys.all });
    },
  });
}
