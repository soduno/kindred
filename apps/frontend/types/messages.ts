import type { MessageReactionDto, MessageReactionKind } from "@some/contracts";
import type { Person } from "@/types/people";

export type { MessageReactionKind };

export interface ChatMessage {
  id: string;
  from: "me" | "them";
  text: string;
  createdAt: string;
  reactions: MessageReactionDto[];
  /** Set while a message I sent is on its way. */
  pending?: boolean;
}

export interface InboxRow {
  /** The conversation id. */
  id: string;
  person: Person;
  handle: string;
  online: boolean;
  unread: boolean;
  lastMessageId: string | null;
  lastMessageAt: string | null;
  preview: string;
}

export interface ChatFriend {
  person: Person;
  handle: string;
  online: boolean;
  lastSeenAt: string | null;
  conversationId: string | null;
  unread: boolean;
  preview: string;
}
