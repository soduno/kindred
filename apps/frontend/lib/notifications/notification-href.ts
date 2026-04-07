import { postHref } from "@/lib/post/post-href";
import { handleHref } from "@/lib/profiles/handle-href";
import type { AppNotification } from "@/types/notifications";

const MY_WALL_PATH = "/profile";
const CONNECTIONS_PATH = "/connections";

/** Where a notification leads: the post it names, the new follower, requests, or your own wall. */
export function notificationHref(notification: AppNotification): string {
  if (notification.postId) return postHref(notification.postId);
  if (notification.kind === "follow") return handleHref(notification.actorHandle);
  if (notification.kind === "follow_request") return CONNECTIONS_PATH;
  return MY_WALL_PATH;
}
