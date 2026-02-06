import { useFeed } from "@/hooks/feed/use-feed";
import { useWatchPosts } from "@/hooks/realtime/use-watch-posts";
import type { FeedTab } from "@/types/feed";

export function usePostList(tab: FeedTab) {
  const feed = useFeed(tab);
  const posts = feed.data ?? [];
  useWatchPosts(posts.map((post) => post.id));

  return {
    posts,
    loading: feed.isPending,
    empty: feed.isSuccess && posts.length === 0,
  };
}
