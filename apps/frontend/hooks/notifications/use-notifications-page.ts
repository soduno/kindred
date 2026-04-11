import { useState } from "react";
import { NOTIFICATION_FILTERS, NOTIFICATION_KIND_ICON } from "@/constants/notifications/notifications.constants";
import { useBadges } from "@/hooks/notifications/use-badges";
import { useFollowBack } from "@/hooks/notifications/use-follow-back";
import { useMarkAllRead } from "@/hooks/notifications/use-mark-all-read";
import { useNotifications } from "@/hooks/notifications/use-notifications";
import { formatTimeAgo } from "@/lib/format/format-time-ago";
import { notificationHref } from "@/lib/notifications/notification-href";
import type { NotificationFilter } from "@/types/notifications";

export function useNotificationsPage() {
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const notifications = useNotifications(filter);
  const unreadCount = useBadges((badges) => badges.notifications).data ?? 0;
  const markAllRead = useMarkAllRead();
  const followBack = useFollowBack();

  const items = (notifications.data ?? []).map((item) => ({
    ...item,
    timeAgo: formatTimeAgo(item.createdAt),
    icon: NOTIFICATION_KIND_ICON[item.kind],
    href: notificationHref(item),
  }));

  return {
    filter,
    filters: NOTIFICATION_FILTERS,
    items,
    loading: notifications.isPending,
    empty: notifications.isSuccess && items.length === 0,
    unreadLabel: unreadCount > 0 ? `${unreadCount} new` : null,
    markAllDisabled: unreadCount === 0,
    onFilterChange: setFilter,
    onMarkAllRead: () => markAllRead.mutate(),
    onFollowBack: (actorId: string) => followBack.mutate(actorId),
  };
}
