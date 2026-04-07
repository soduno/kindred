import type { Badges } from "@some/contracts";
import { useQueryClient } from "@tanstack/react-query";
import { useRealtimeEvent } from "@/hooks/realtime/use-realtime-event";
import { notificationsKeys } from "@/lib/api/notifications/notifications.keys";

/** The one listener for `badges`: the server sends the new unread counts whenever they move. */
export function useLiveBadges() {
  const queryClient = useQueryClient();

  useRealtimeEvent("badges", ({ badges }) => {
    queryClient.setQueryData<Badges>(notificationsKeys.badges(), (current) => current && { ...current, ...badges });
  });
}
