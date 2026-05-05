import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { endSession } from "@/lib/api/settings/settings.api";
import { settingsKeys } from "@/lib/api/settings/settings.keys";
import type { ActiveSession } from "@/types/settings";

/** Optimistic: the device leaves the list at once and comes back if logging it out fails. */
export function useEndSession() {
  const client = useApi();
  const queryClient = useQueryClient();
  const key = settingsKeys.sessions();

  return useMutation({
    mutationFn: (sessionId: string) => endSession(client, sessionId),
    onMutate: async (sessionId) => {
      await queryClient.cancelQueries({ queryKey: key });
      const snapshot = queryClient.getQueryData<ActiveSession[]>(key);
      queryClient.setQueryData<ActiveSession[]>(key, (sessions) => sessions?.filter((s) => s.id !== sessionId));
      return { snapshot };
    },
    onError: (_error, _sessionId, context) => queryClient.setQueryData(key, context?.snapshot),
  });
}
