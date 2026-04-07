import type { Badges } from "@some/contracts";
import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchBadges } from "@/lib/api/notifications/notifications.api";
import { notificationsKeys } from "@/lib/api/notifications/notifications.keys";

/** The unread counts on the bell and on Messages. Live through the `badges` event, so never stale. */
export function useBadges<T = Badges>(select?: (badges: Badges) => T) {
  const client = useApi();
  return useQuery({
    queryKey: notificationsKeys.badges(),
    queryFn: () => fetchBadges(client),
    staleTime: Number.POSITIVE_INFINITY,
    select,
  });
}
