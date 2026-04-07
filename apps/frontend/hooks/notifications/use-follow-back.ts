import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { connectionsKeys } from "@/lib/api/connections/connections.keys";
import { meKeys } from "@/lib/api/me/me.keys";
import { notificationsKeys } from "@/lib/api/notifications/notifications.keys";
import { setFollowing } from "@/lib/api/users/users.api";
import type { AppNotification } from "@/types/notifications";

/** Optimistic: the button goes away at once, and comes back if following fails. */
export function useFollowBack() {
  const client = useApi();
  const queryClient = useQueryClient();
  const listsKey = notificationsKeys.lists();

  function setCanFollowBack(actorId: string, canFollowBack: boolean) {
    queryClient.setQueriesData<AppNotification[]>({ queryKey: listsKey }, (items) =>
      items?.map((item) => (item.kind === "follow" && item.actor.id === actorId ? { ...item, canFollowBack } : item)),
    );
  }

  return useMutation({
    mutationFn: (actorId: string) => setFollowing(client, actorId, true),
    onMutate: async (actorId) => {
      await queryClient.cancelQueries({ queryKey: listsKey });
      setCanFollowBack(actorId, false);
    },
    onError: (_error, actorId) => setCanFollowBack(actorId, true),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: connectionsKeys.all });
      queryClient.invalidateQueries({ queryKey: meKeys.all });
    },
  });
}
