import type { ChatFriendDto } from "@some/contracts";
import { toMessage } from "./inbox-row.js";

export interface ChatFriendRow {
  id: string;
  handle: string;
  display_name: string;
  avatar_url: string | null;
  last_seen_at: Date | null;
  conversation_id: string | null;
  unread: number;
  last_id: string | null;
  last_sender_id: string | null;
  last_body: string | null;
  last_created_at: Date | null;
}

export function toChatFriend(row: ChatFriendRow, online: boolean): ChatFriendDto {
  const lastMessage =
    row.conversation_id && row.last_id && row.last_sender_id && row.last_body !== null && row.last_created_at
      ? toMessage({
          id: row.last_id,
          conversationId: row.conversation_id,
          senderId: row.last_sender_id,
          body: row.last_body,
          createdAt: row.last_created_at,
        })
      : null;

  return {
    user: { id: row.id, handle: row.handle, displayName: row.display_name, avatarUrl: row.avatar_url },
    online,
    lastSeenAt: row.last_seen_at?.toISOString() ?? null,
    conversationId: row.conversation_id,
    unread: row.unread,
    lastMessage,
  };
}
