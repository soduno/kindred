import type { FeedItem, Page, PostDetailDto } from "@some/contracts";
import type { ApiClient } from "@/lib/api/api-client";

export function fetchPost(client: ApiClient, postId: string): Promise<PostDetailDto> {
  return client.call("GET", `/posts/${postId}`);
}

/** Direct replies, top first, each followed by its own answers. */
export function fetchReplies(client: ApiClient, postId: string): Promise<Page<FeedItem>> {
  return client.call("GET", `/posts/${postId}/replies`);
}
