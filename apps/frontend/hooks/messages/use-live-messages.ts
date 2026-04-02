import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/hooks/auth/use-session";
import { useRealtimeEvent } from "@/hooks/realtime/use-realtime-event";
import { messagesKeys } from "@/lib/api/messages/messages.keys";
import { appendMessage } from "@/lib/messages/append-message";
import { toChatMessage } from "@/lib/messages/to-chat-message";
import { withReactions } from "@/lib/messages/with-reactions";
import type { ChatFriend, ChatMessage, InboxRow } from "@/types/messages";

/**
 * The one listener for `message.created`, `message.reactions`, `typing` and `presence`: new messages and
 * reactions land in open chats, "Typing…" shows, and online dots go live.
 */
export function useLiveMessages() {
  const queryClient = useQueryClient();
  const myId = useSession()?.user.id;

  useRealtimeEvent("message.created", ({ message }) => {
    queryClient.setQueryData<ChatMessage[]>(messagesKeys.thread(message.conversationId), (messages) =>
      appendMessage(messages, toChatMessage(message, myId)),
    );
    // Their message arrived, so they're no longer typing it.
    if (message.senderId !== myId) queryClient.setQueryData(messagesKeys.typing(message.conversationId), null);
    queryClient.invalidateQueries({ queryKey: messagesKeys.inbox() });
    queryClient.invalidateQueries({ queryKey: messagesKeys.friends() });
  });

  useRealtimeEvent("message.reactions", ({ conversationId, messageId, reactions }) => {
    queryClient.setQueryData<ChatMessage[]>(messagesKeys.thread(conversationId), (messages) =>
      withReactions(messages, messageId, reactions),
    );
  });

  useRealtimeEvent("typing", ({ conversationId, userId }) => {
    if (userId !== myId) queryClient.setQueryData(messagesKeys.typing(conversationId), Date.now());
  });

  useRealtimeEvent("presence", ({ userId, online, lastSeenAt }) => {
    queryClient.setQueryData<InboxRow[]>(messagesKeys.inbox(), (rows) =>
      rows?.map((row) => (row.person.id === userId ? { ...row, online } : row)),
    );
    queryClient.setQueryData<ChatFriend[]>(messagesKeys.friends(), (friends) =>
      friends?.map((friend) => (friend.person.id === userId ? { ...friend, online, lastSeenAt } : friend)),
    );
  });
}
