import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchPendingWallPosts } from "@/lib/api/wall/wall.api";
import { wallKeys } from "@/lib/api/wall/wall.keys";
import { toWallPost } from "@/lib/wall/to-wall-post";
import type { PendingWallPost } from "@/types/wall";

export function usePendingWallPosts(enabled: boolean) {
  const client = useApi();
  return useQuery({
    queryKey: wallKeys.pending(),
    queryFn: async (): Promise<PendingWallPost[]> =>
      (await fetchPendingWallPosts(client)).map((item) => toWallPost(item, item.wallOwnerId ?? "")),
    enabled,
  });
}
