import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { openConversation } from "@/lib/api/messages/messages.api";
import { messagesKeys } from "@/lib/api/messages/messages.keys";

/** Finds or starts my conversation with someone, without leaving the page. */
export function useStartConversation() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => openConversation(client, userId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: messagesKeys.inbox() });
      queryClient.invalidateQueries({ queryKey: messagesKeys.friends() });
    },
  });
}
