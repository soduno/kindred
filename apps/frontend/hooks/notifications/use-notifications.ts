import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchNotifications } from "@/lib/api/notifications/notifications.api";
import { notificationsKeys } from "@/lib/api/notifications/notifications.keys";
import { toAppNotification } from "@/lib/notifications/to-app-notification";
import type { AppNotification, NotificationFilter } from "@/types/notifications";

export function useNotifications(filter: NotificationFilter) {
  const client = useApi();
  return useQuery({
    queryKey: notificationsKeys.list(filter),
    queryFn: async () =>
      (await fetchNotifications(client, filter)).items
        .map(toAppNotification)
        .filter((item): item is AppNotification => item !== null),
  });
}
