import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { useSession } from "@/hooks/auth/use-session";
import { fetchMessages } from "@/lib/api/messages/messages.api";
import { messagesKeys } from "@/lib/api/messages/messages.keys";
import { toChatMessage } from "@/lib/messages/to-chat-message";

/** The newest messages of a conversation, oldest first so they read top to bottom. */
export function useThread(conversationId: string) {
  const client = useApi();
  const myId = useSession()?.user.id;

  return useQuery({
    queryKey: messagesKeys.thread(conversationId),
    queryFn: async () =>
      (await fetchMessages(client, conversationId)).items.map((message) => toChatMessage(message, myId)).reverse(),
  });
}
