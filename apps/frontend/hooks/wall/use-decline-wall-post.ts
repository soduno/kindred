import { useMutation } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { useOptimisticPending } from "@/hooks/wall/use-optimistic-pending";
import { declineWallPost } from "@/lib/api/wall/wall.api";

export function useDeclineWallPost() {
  const client = useApi();
  return useMutation({ mutationFn: (postId: string) => declineWallPost(client, postId), ...useOptimisticPending() });
}
