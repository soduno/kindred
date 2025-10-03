import type { InboxItem, MessageDto, MessageReactionDto, ThreadMessageDto } from "@some/contracts";

/** One conversation as my inbox lists it, from the point of view of `me`. */
export interface InboxRow {
  id: string;
  last_message_at: Date | null;
  unread: number;
  other_id: string;
  handle: string;
  display_name: string;
  avatar_url: string | null;
  last_id: string | null;
  last_sender_id: string | null;
  last_body: string | null;
  last_created_at: Date | null;
  other_read_at: Date | null;
}

export interface MessageRow {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: Date;
}

export function toMessage(row: MessageRow): MessageDto {
  return {
    id: row.id,
    conversationId: row.conversationId,
    senderId: row.senderId,
    body: row.body,
    createdAt: row.createdAt.toISOString(),
  };
}

export interface ThreadMessageRow extends MessageRow {
  reactions: MessageReactionDto[];
}

export function toThreadMessage(row: ThreadMessageRow): ThreadMessageDto {
  return { ...toMessage(row), reactions: row.reactions };
}

export function toInboxItem(row: InboxRow, online: boolean): InboxItem {
  const lastMessage =
    row.last_id && row.last_sender_id && row.last_body !== null && row.last_created_at
      ? toMessage({
          id: row.last_id,
          conversationId: row.id,
          senderId: row.last_sender_id,
          body: row.last_body,
          createdAt: row.last_created_at,
        })
      : null;

  return {
    id: row.id,
    otherUser: {
      id: row.other_id,
      handle: row.handle,
      displayName: row.display_name,
      avatarUrl: row.avatar_url,
    },
    lastMessageAt: row.last_message_at?.toISOString() ?? null,
    lastMessage,
    unread: row.unread,
    online,
    otherReadAt: row.other_read_at?.toISOString() ?? null,
  };
}
