import type { NotificationDto } from "@some/contracts";
import { NOTIFICATION_VERB } from "@/constants/notifications/notifications.constants";
import { toPerson } from "@/lib/people/to-person";
import type { AppNotification } from "@/types/notifications";

function othersOf(actorCount: number): string {
  const others = actorCount - 1;
  if (others <= 0) return "";
  return others === 1 ? "and 1 other " : `and ${others} others `;
}

/** Null when the group has no actor left (everyone in it deleted their account). */
export function toAppNotification(notification: NotificationDto): AppNotification | null {
  const actor = notification.actors[0];
  if (!actor) return null;

  return {
    id: notification.id,
    kind: notification.type,
    actor: toPerson(actor),
    actorHandle: actor.handle,
    text: `${othersOf(notification.actorCount)}${NOTIFICATION_VERB[notification.type]}`,
    quote: notification.excerpt,
    postId: notification.postId,
    createdAt: notification.createdAt,
    unread: !notification.read,
    canFollowBack: notification.type === "follow" && !notification.followingBack,
  };
}
