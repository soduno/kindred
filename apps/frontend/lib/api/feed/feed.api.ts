import type { CreatePostInput, FeedItem, FeedTab, Page, ReactionKind, ReactionResult } from "@some/contracts";
import type { ApiClient } from "@/lib/api/api-client";

export function fetchFeed(client: ApiClient, tab: FeedTab): Promise<Page<FeedItem>> {
  return client.call("GET", `/feed?tab=${tab}`);
}

export function createPost(client: ApiClient, body: CreatePostInput): Promise<FeedItem> {
  return client.call("POST", "/posts", body);
}

/** `null` takes my reaction away. */
export function setReaction(client: ApiClient, postId: string, kind: ReactionKind | null): Promise<ReactionResult> {
  const path = `/posts/${postId}/reaction`;
  return kind ? client.call("PUT", path, { kind }) : client.call("DELETE", path);
}
