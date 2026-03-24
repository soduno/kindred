import type { MessageDto, ThreadMessageDto } from "@some/contracts";
import type { ChatMessage } from "@/types/messages";

/** A live new message arrives without reactions; a thread page has them. */
export function toChatMessage(message: MessageDto | ThreadMessageDto, myId: string | undefined): ChatMessage {
  return {
    id: message.id,
    from: message.senderId === myId ? "me" : "them",
    text: message.body,
    createdAt: message.createdAt,
    reactions: "reactions" in message ? message.reactions : [],
  };
}
