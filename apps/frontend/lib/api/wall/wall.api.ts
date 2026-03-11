import type { FeedItem, Page, WallSettings } from "@some/contracts";
import type { ApiClient } from "@/lib/api/api-client";
import type { ProfileTab } from "@/types/wall";

/** The wall (own and guest posts) or only the person's own posts. */
export function fetchWallPosts(client: ApiClient, userId: string, tab: ProfileTab): Promise<Page<FeedItem>> {
  return client.call("GET", tab === "wall" ? `/users/${userId}/wall` : `/users/${userId}/posts`);
}

export function fetchPendingWallPosts(client: ApiClient): Promise<FeedItem[]> {
  return client.call("GET", "/me/wall/pending");
}

export function approveWallPost(client: ApiClient, postId: string): Promise<FeedItem> {
  return client.call("POST", `/me/wall/pending/${postId}/approve`);
}

export function declineWallPost(client: ApiClient, postId: string): Promise<void> {
  return client.call("DELETE", `/me/wall/pending/${postId}`);
}

/** Takes a guest's approved post off my wall. */
export function removeWallPost(client: ApiClient, postId: string): Promise<void> {
  return client.call("DELETE", `/me/wall/${postId}`);
}

export function fetchWallSettings(client: ApiClient): Promise<WallSettings> {
  return client.call("GET", "/me/wall-settings");
}

export function updateWallSettings(client: ApiClient, change: Partial<WallSettings>): Promise<WallSettings> {
  return client.call("PATCH", "/me/wall-settings", change);
}
