import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { discussionsKeys } from "@/lib/api/discussions/discussions.keys";
import { setReaction } from "@/lib/api/feed/feed.api";
import type { ThreadComment } from "@/types/discussions";

interface LikeChange {
  threadId: string;
  commentId: string;
  liked: boolean;
}

const LIKE = "love";

/** A like is a Love reaction on the reply. Optimistic, and rolled back if it fails. */
export function useSetCommentLiked() {
  const client = useApi();
  const queryClient = useQueryClient();

  function write({ threadId, commentId, liked }: LikeChange) {
    queryClient.setQueryData<ThreadComment[]>(discussionsKeys.comments(threadId), (comments) =>
      comments?.map((comment) =>
        comment.id === commentId && comment.liked !== liked
          ? { ...comment, liked, likes: comment.likes + (liked ? 1 : -1) }
          : comment,
      ),
    );
  }

  return useMutation({
    mutationFn: ({ commentId, liked }: LikeChange) => setReaction(client, commentId, liked ? LIKE : null),
    onMutate: async (change) => {
      await queryClient.cancelQueries({ queryKey: discussionsKeys.comments(change.threadId) });
      write(change);
    },
    onError: (_error, change) => write({ ...change, liked: !change.liked }),
  });
}
