import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchFeed } from "@/lib/api/feed/feed.api";
import { feedKeys } from "@/lib/api/feed/feed.keys";
import { toFeedPost } from "@/lib/feed/to-feed-post";
import type { FeedTab } from "@/types/feed";

/** The newest page of the tab. */
export function useFeed(tab: FeedTab) {
  const client = useApi();
  return useQuery({
    queryKey: feedKeys.list(tab),
    queryFn: async () => (await fetchFeed(client, tab)).items.map(toFeedPost),
  });
}
