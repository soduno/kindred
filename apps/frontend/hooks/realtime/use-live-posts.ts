import { useQueryClient } from "@tanstack/react-query";
import { useRealtimeEvent } from "@/hooks/realtime/use-realtime-event";
import { feedKeys } from "@/lib/api/feed/feed.keys";
import type { FeedPost } from "@/types/feed";

/**
 * The one listener for `post.created`: someone I follow posted, so the feeds refetch and the server
 * decides where the post shows. A post this tab already put in the feed itself is left alone.
 */
export function useLivePosts() {
  const queryClient = useQueryClient();

  useRealtimeEvent("post.created", ({ postId }) => {
    const feeds = queryClient.getQueriesData<FeedPost[]>({ queryKey: feedKeys.lists() });
    const alreadyShown = feeds.some(([, posts]) => posts?.some((post) => post.id === postId));
    if (alreadyShown) return;

    void queryClient.invalidateQueries({ queryKey: feedKeys.lists() });
  });
}
