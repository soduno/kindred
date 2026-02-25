import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { createPost } from "@/lib/api/feed/feed.api";
import { feedKeys } from "@/lib/api/feed/feed.keys";
import { postKeys } from "@/lib/api/post/post.keys";
import { toPostReply } from "@/lib/post/to-post-reply";
import type { PostDetail } from "@/types/post";

export function useAddReply(postId: string) {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: string) => toPostReply(await createPost(client, { body, replyToId: postId }), postId),
    onSuccess: (reply) => {
      queryClient.setQueryData<PostDetail>(
        postKeys.detail(postId),
        (detail) => detail && { ...detail, replies: [reply, ...detail.replies], replyCount: detail.replyCount + 1 },
      );
      // The comment count on the post's card in the feed moved.
      queryClient.invalidateQueries({ queryKey: feedKeys.lists() });
    },
  });
}
