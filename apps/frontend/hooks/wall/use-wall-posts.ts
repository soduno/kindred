import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchWallPosts } from "@/lib/api/wall/wall.api";
import { wallKeys } from "@/lib/api/wall/wall.keys";
import { toWallPost } from "@/lib/wall/to-wall-post";
import type { ProfileTab } from "@/types/wall";

/** The newest page of someone's wall or own posts; waits until their id is known. */
export function useWallPosts(userId: string | undefined, tab: ProfileTab, enabled = true) {
  const client = useApi();
  return useQuery({
    queryKey: wallKeys.posts(userId ?? "", tab),
    queryFn: async () => {
      const owner = userId ?? "";
      return (await fetchWallPosts(client, owner, tab)).items.map((item) => toWallPost(item, owner));
    },
    enabled: enabled && userId !== undefined,
  });
}
