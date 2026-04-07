import type { NotificationFilter } from "@some/contracts";

export const notificationsKeys = {
  all: ["notifications"] as const,
  lists: () => [...notificationsKeys.all, "list"] as const,
  list: (filter: NotificationFilter) => [...notificationsKeys.lists(), filter] as const,
  badges: () => [...notificationsKeys.all, "badges"] as const,
};
