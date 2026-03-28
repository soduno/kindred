import type { MessageReactionDto } from "@some/contracts";
import type { ChatMessage } from "@/types/messages";

/** The thread with one message's reactions replaced. */
export function withReactions(
  messages: ChatMessage[] | undefined,
  messageId: string,
  reactions: MessageReactionDto[],
): ChatMessage[] | undefined {
  return messages?.map((message) => (message.id === messageId ? { ...message, reactions } : message));
}
