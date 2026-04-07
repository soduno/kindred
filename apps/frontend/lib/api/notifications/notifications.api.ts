import type { Badges, NotificationDto, NotificationFilter, Page } from "@some/contracts";
import type { ApiClient } from "@/lib/api/api-client";

/** Newest activity first; a group that grows moves back to the top. */
export function fetchNotifications(client: ApiClient, filter: NotificationFilter): Promise<Page<NotificationDto>> {
  return client.call("GET", `/notifications?filter=${filter}`);
}

export function markAllNotificationsRead(client: ApiClient): Promise<void> {
  return client.call("POST", "/notifications/read-all");
}

/** The sidebar's unread counts; the realtime `badges` event keeps them current. */
export function fetchBadges(client: ApiClient): Promise<Badges> {
  return client.call("GET", "/me/badges");
}
