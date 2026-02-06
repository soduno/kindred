import type { FeedPost } from "@/types/feed";

export function replacePost(posts: FeedPost[] | undefined, next: FeedPost): FeedPost[] | undefined {
  return posts?.map((post) => (post.id === next.id ? next : post));
}
