import { useQueryClient } from "@tanstack/react-query";
import { NOTIFICATION_KIND_FILTER } from "@/constants/notifications/notifications.constants";
import { useRealtimeEvent } from "@/hooks/realtime/use-realtime-event";
import { notificationsKeys } from "@/lib/api/notifications/notifications.keys";
import { toAppNotification } from "@/lib/notifications/to-app-notification";
import type { AppNotification } from "@/types/notifications";

/**
 * The one listener for `notification.created`. A grouped notification keeps its id as people join
 * it, so the row moves to the top instead of showing twice.
 */
export function useLiveNotifications() {
  const queryClient = useQueryClient();

  useRealtimeEvent("notification.created", ({ notification }) => {
    const item = toAppNotification(notification);
    if (!item) return;

    for (const filter of ["all", NOTIFICATION_KIND_FILTER[item.kind]] as const) {
      queryClient.setQueryData<AppNotification[]>(
        notificationsKeys.list(filter),
        (items) => items && [{ ...item, fresh: true }, ...items.filter((existing) => existing.id !== item.id)],
      );
    }
  });
}
