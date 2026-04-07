import type { IconName } from "@/components/ui/icon.constants";
import type { NotificationFilter, NotificationKind } from "@/types/notifications";

export const NOTIFICATION_FILTERS: { id: NotificationFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "mentions", label: "Mentions" },
  { id: "reactions", label: "Reactions" },
  { id: "follows", label: "Follows" },
];

/** Which filter tab a live notification also belongs in. */
export const NOTIFICATION_KIND_FILTER: Record<NotificationKind, NotificationFilter> = {
  reaction: "reactions",
  reply: "mentions",
  mention: "mentions",
  follow: "follows",
  follow_request: "follows",
  wall_post: "mentions",
};

export const NOTIFICATION_KIND_ICON: Record<NotificationKind, IconName> = {
  reaction: "flame",
  reply: "chat",
  mention: "at",
  follow: "user-plus",
  follow_request: "user-plus",
  wall_post: "pencil",
};

/** What the people did, after their names. */
export const NOTIFICATION_VERB: Record<NotificationKind, string> = {
  reaction: "reacted to your post",
  reply: "replied to your post",
  mention: "mentioned you",
  follow: "started following you",
  follow_request: "wants to follow you",
  wall_post: "posted on your wall",
};
