import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { markConversationRead } from "@/lib/api/messages/messages.api";
import { messagesKeys } from "@/lib/api/messages/messages.keys";
import type { InboxRow } from "@/types/messages";

interface ReadUpTo {
  conversationId: string;
  messageId: string;
}

/** Optimistic: the unread dot goes at once; the badge follows from the server's `badges` event. */
export function useMarkThreadRead() {
  const client = useApi();
  const queryClient = useQueryClient();
  const inboxKey = messagesKeys.inbox();

  return useMutation({
    mutationFn: ({ conversationId, messageId }: ReadUpTo) => markConversationRead(client, conversationId, messageId),
    onMutate: async ({ conversationId }) => {
      await queryClient.cancelQueries({ queryKey: inboxKey });
      const snapshot = queryClient.getQueryData<InboxRow[]>(inboxKey);
      queryClient.setQueryData<InboxRow[]>(inboxKey, (rows) =>
        rows?.map((row) => (row.id === conversationId ? { ...row, unread: false } : row)),
      );
      return { snapshot };
    },
    onError: (_error, _read, context) => queryClient.setQueryData(inboxKey, context?.snapshot),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: messagesKeys.friends() }),
  });
}
