import type {
  ChatFriendDto,
  InboxFolder,
  InboxItem,
  MessageReactionKind,
  MessageReactionsDto,
  Page,
  ThreadMessageDto,
} from "@some/contracts";
import type { ApiClient } from "@/lib/api/api-client";

/** Newest activity first. Requests holds first messages from people I don't follow. */
export function fetchInbox(client: ApiClient, folder: InboxFolder): Promise<Page<InboxItem>> {
  return client.call("GET", `/conversations?folder=${folder}`);
}

/** The newest page of a conversation, newest message first. */
export function fetchMessages(client: ApiClient, conversationId: string): Promise<Page<ThreadMessageDto>> {
  return client.call("GET", `/conversations/${conversationId}/messages`);
}

export function sendMessage(client: ApiClient, conversationId: string, body: string): Promise<ThreadMessageDto> {
  return client.call("POST", `/conversations/${conversationId}/messages`, { body });
}

/** Love or Dislike on a message; `null` takes mine away. Answers with all its reactions. */
export function reactToMessage(
  client: ApiClient,
  conversationId: string,
  messageId: string,
  kind: MessageReactionKind | null,
): Promise<MessageReactionsDto> {
  const path = `/conversations/${conversationId}/messages/${messageId}/reaction`;
  return kind ? client.call("PUT", path, { kind }) : client.call("DELETE", path);
}

/** Finds or starts my conversation with someone. */
export function openConversation(client: ApiClient, userId: string): Promise<InboxItem> {
  return client.call("POST", "/conversations", { userId });
}

/** Marks everything up to and including `messageId` read. */
export function markConversationRead(client: ApiClient, conversationId: string, messageId: string): Promise<void> {
  return client.call("POST", `/conversations/${conversationId}/read`, { messageId });
}

/** Everyone I follow or who follows me, for the quick chat: unread first, then online. */
export function fetchChatFriends(client: ApiClient): Promise<ChatFriendDto[]> {
  return client.call("GET", "/me/chat-friends");
}
