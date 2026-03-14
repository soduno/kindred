import { useQueryClient } from "@tanstack/react-query";
import { wallKeys } from "@/lib/api/wall/wall.keys";
import type { PendingWallPost } from "@/types/wall";

/** Shared onMutate/onError for approving and declining: the post leaves the queue at once. */
export function useOptimisticPending() {
  const queryClient = useQueryClient();
  const pendingKey = wallKeys.pending();

  return {
    onMutate: async (postId: string) => {
      await queryClient.cancelQueries({ queryKey: pendingKey });
      const snapshot = queryClient.getQueryData<PendingWallPost[]>(pendingKey);
      queryClient.setQueryData<PendingWallPost[]>(pendingKey, (posts) => posts?.filter((post) => post.id !== postId));
      return { snapshot };
    },
    onError: (_error: unknown, _postId: string, context: { snapshot: PendingWallPost[] | undefined } | undefined) => {
      queryClient.setQueryData(pendingKey, context?.snapshot);
    },
  };
}
