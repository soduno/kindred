import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchPost, fetchReplies } from "@/lib/api/post/post.api";
import { postKeys } from "@/lib/api/post/post.keys";
import { toFeedPost } from "@/lib/feed/to-feed-post";
import { toPostReply } from "@/lib/post/to-post-reply";
import type { PostDetail } from "@/types/post";

/** The post and its first page of replies, fetched side by side. */
export function usePost(postId: string) {
  const client = useApi();

  return useQuery({
    queryKey: postKeys.detail(postId),
    queryFn: async (): Promise<PostDetail> => {
      const [post, replies] = await Promise.all([fetchPost(client, postId), fetchReplies(client, postId)]);
      return {
        post: toFeedPost(post),
        followingAuthor: post.followingAuthor,
        replyCount: post.replyCount,
        repostCount: post.repostCount,
        replies: replies.items.map((reply) => toPostReply(reply, postId)),
      };
    },
  });
}
