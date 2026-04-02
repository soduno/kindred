import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { useSession } from "@/hooks/auth/use-session";
import { sendMessage } from "@/lib/api/messages/messages.api";
import { messagesKeys } from "@/lib/api/messages/messages.keys";
import { appendMessage } from "@/lib/messages/append-message";
import { toChatMessage } from "@/lib/messages/to-chat-message";
import type { ChatMessage } from "@/types/messages";

/** Optimistic: the bubble shows at once as "Sending…", then becomes the server's message. */
export function useSendMessage(conversationId: string) {
  const client = useApi();
  const queryClient = useQueryClient();
  const myId = useSession()?.user.id;
  const threadKey = messagesKeys.thread(conversationId);

  function withoutPending(pendingId: string) {
    queryClient.setQueryData<ChatMessage[]>(threadKey, (messages) => messages?.filter((m) => m.id !== pendingId));
  }

  return useMutation({
    mutationFn: (text: string) => sendMessage(client, conversationId, text),
    onMutate: async (text) => {
      await queryClient.cancelQueries({ queryKey: threadKey });
      const pending: ChatMessage = {
        id: `pending-${Date.now()}`,
        from: "me",
        text,
        createdAt: new Date().toISOString(),
        reactions: [],
        pending: true,
      };
      queryClient.setQueryData<ChatMessage[]>(threadKey, (messages) => appendMessage(messages, pending));
      return { pendingId: pending.id };
    },
    onError: (_error, _text, context) => {
      if (context) withoutPending(context.pendingId);
    },
    onSuccess: (message, _text, context) => {
      withoutPending(context.pendingId);
      queryClient.setQueryData<ChatMessage[]>(threadKey, (messages) =>
        appendMessage(messages, toChatMessage(message, myId)),
      );
      queryClient.invalidateQueries({ queryKey: messagesKeys.inbox() });
      queryClient.invalidateQueries({ queryKey: messagesKeys.friends() });
    },
  });
}
