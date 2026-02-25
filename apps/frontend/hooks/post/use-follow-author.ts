import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { feedKeys } from "@/lib/api/feed/feed.keys";
import { postKeys } from "@/lib/api/post/post.keys";
import { setFollowing } from "@/lib/api/users/users.api";
import type { PostDetail } from "@/types/post";

/** Optimistic Follow / Following on a post's author. */
export function useFollowAuthor(postId: string) {
  const client = useApi();
  const queryClient = useQueryClient();
  const detailKey = postKeys.detail(postId);

  function writeFollowing(followingAuthor: boolean) {
    queryClient.setQueryData<PostDetail>(detailKey, (detail) => detail && { ...detail, followingAuthor });
  }

  return useMutation({
    mutationFn: ({ authorId, following }: { authorId: string; following: boolean }) =>
      setFollowing(client, authorId, following),
    onMutate: async ({ following }) => {
      await queryClient.cancelQueries({ queryKey: detailKey });
      writeFollowing(following);
    },
    onError: (_error, { following }) => writeFollowing(!following),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: feedKeys.list("following") }),
  });
}
