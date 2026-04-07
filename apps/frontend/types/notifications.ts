import type { NotificationFilter, NotificationType } from "@some/contracts";
import type { Person } from "@/types/people";

export type { NotificationFilter };
export type NotificationKind = NotificationType;

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  /** The newest person in the group. */
  actor: Person;
  actorHandle: string;
  /** Follows the actor's name: "and 2 others reacted to your post". */
  text: string;
  quote: string | null;
  postId: string | null;
  createdAt: string;
  unread: boolean;
  canFollowBack: boolean;
  /** Arrived live while the app was open; the row flashes once. */
  fresh?: boolean;
}
