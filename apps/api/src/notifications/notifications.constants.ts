import type { NotificationFilter, NotificationType } from "@some/contracts";

/** The badge shows "99+" past this, so counting stops there and stays a short index scan. */
export const UNREAD_NOTIFICATIONS_CAP = 100;
/** People named in a grouped notification; the rest are "and 12 others". */
export const ACTORS_SHOWN = 2;
export const EXCERPT_LENGTH = 140;

export const TYPES_IN_FILTER: Record<NotificationFilter, readonly NotificationType[]> = {
  all: ["reaction", "reply", "mention", "follow", "follow_request", "wall_post"],
  mentions: ["reply", "mention", "wall_post"],
  reactions: ["reaction"],
  follows: ["follow", "follow_request"],
};

/** @handle in a post. Matches the handle rules: letters, digits and underscore, 3–30 long. */
export const MENTION_PATTERN = /(?<![\w@])@([a-z0-9_]{3,30})\b/gi;
export const MENTIONS_PER_POST = 10;
