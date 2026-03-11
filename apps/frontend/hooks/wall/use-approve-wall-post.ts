import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { useOptimisticPending } from "@/hooks/wall/use-optimistic-pending";
import { approveWallPost } from "@/lib/api/wall/wall.api";
import { wallKeys } from "@/lib/api/wall/wall.keys";

export function useApproveWallPost() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: string) => approveWallPost(client, postId),
    ...useOptimisticPending(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: wallKeys.postLists() }),
  });
}
