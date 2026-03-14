import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { removeWallPost } from "@/lib/api/wall/wall.api";
import { wallKeys } from "@/lib/api/wall/wall.keys";
import type { WallPost } from "@/types/wall";

/** Optimistic: a guest's post leaves my wall at once, and comes back if removing fails. */
export function useRemoveWallPost() {
  const client = useApi();
  const queryClient = useQueryClient();
  const listsKey = wallKeys.postLists();

  return useMutation({
    mutationFn: (postId: string) => removeWallPost(client, postId),
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: listsKey });
      const snapshot = queryClient.getQueriesData<WallPost[]>({ queryKey: listsKey });
      queryClient.setQueriesData<WallPost[]>({ queryKey: listsKey }, (posts) =>
        posts?.filter((post) => post.id !== postId),
      );
      return { snapshot };
    },
    onError: (_error, _postId, context) => {
      for (const [key, posts] of context?.snapshot ?? []) queryClient.setQueryData(key, posts);
    },
  });
}
