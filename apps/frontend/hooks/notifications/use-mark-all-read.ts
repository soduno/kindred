import type { Badges } from "@some/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { markAllNotificationsRead } from "@/lib/api/notifications/notifications.api";
import { notificationsKeys } from "@/lib/api/notifications/notifications.keys";
import type { AppNotification } from "@/types/notifications";

/** Optimistic: every row and the bell go quiet at once, and come back if it fails. */
export function useMarkAllRead() {
  const client = useApi();
  const queryClient = useQueryClient();
  const listsKey = notificationsKeys.lists();
  const badgesKey = notificationsKeys.badges();

  return useMutation({
    mutationFn: () => markAllNotificationsRead(client),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: notificationsKeys.all });
      const lists = queryClient.getQueriesData<AppNotification[]>({ queryKey: listsKey });
      const badges = queryClient.getQueryData<Badges>(badgesKey);
      queryClient.setQueriesData<AppNotification[]>({ queryKey: listsKey }, (items) =>
        items?.map((item) => ({ ...item, unread: false })),
      );
      queryClient.setQueryData<Badges>(badgesKey, (current) => current && { ...current, notifications: 0 });
      return { lists, badges };
    },
    onError: (_error, _variables, context) => {
      for (const [key, items] of context?.lists ?? []) queryClient.setQueryData(key, items);
      queryClient.setQueryData(badgesKey, context?.badges);
    },
  });
}
