import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { useSession } from "@/hooks/auth/use-session";
import { reactToMessage } from "@/lib/api/messages/messages.api";
import { messagesKeys } from "@/lib/api/messages/messages.keys";
import { withReactions } from "@/lib/messages/with-reactions";
import type { ChatMessage, MessageReactionKind } from "@/types/messages";

interface Reaction {
  message: ChatMessage;
  kind: MessageReactionKind | null;
}

/** Optimistic Love / Dislike on a message; the server's list replaces the guess. */
export function useReactToMessage(conversationId: string) {
  const client = useApi();
  const queryClient = useQueryClient();
  const myId = useSession()?.user.id ?? "";
  const threadKey = messagesKeys.thread(conversationId);

  return useMutation({
    mutationFn: ({ message, kind }: Reaction) => reactToMessage(client, conversationId, message.id, kind),
    onMutate: async ({ message, kind }) => {
      await queryClient.cancelQueries({ queryKey: threadKey });
      const others = message.reactions.filter((reaction) => reaction.userId !== myId);
      const reactions = kind ? [...others, { userId: myId, kind }] : others;
      queryClient.setQueryData<ChatMessage[]>(threadKey, (messages) => withReactions(messages, message.id, reactions));
      return { previous: message.reactions };
    },
    onError: (_error, { message }, context) => {
      if (context) {
        queryClient.setQueryData<ChatMessage[]>(threadKey, (messages) =>
          withReactions(messages, message.id, context.previous),
        );
      }
    },
    onSuccess: (result) =>
      queryClient.setQueryData<ChatMessage[]>(threadKey, (messages) =>
        withReactions(messages, result.messageId, result.reactions),
      ),
  });
}
